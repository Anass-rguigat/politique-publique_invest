package ma.gov.micepp.ims.notification.service.impl;

import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.audit.service.AuditService;
import ma.gov.micepp.ims.common.exception.ForbiddenException;
import ma.gov.micepp.ims.common.exception.NotFoundException;
import ma.gov.micepp.ims.common.security.RbacService;
import ma.gov.micepp.ims.common.security.SecurityUtils;
import ma.gov.micepp.ims.domain.entity.Notification;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.notification.dto.NotificationReadAllResponse;
import ma.gov.micepp.ims.notification.dto.NotificationReadResponse;
import ma.gov.micepp.ims.notification.dto.NotificationResponse;
import ma.gov.micepp.ims.notification.mapper.NotificationMapper;
import ma.gov.micepp.ims.notification.repository.NotificationRepository;
import ma.gov.micepp.ims.notification.service.NotificationService;
import ma.gov.micepp.ims.notification.support.SocketNotificationEmitter;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationMapper notificationMapper;
    private final SecurityUtils securityUtils;
    private final RbacService rbacService;
    private final AuditService auditService;
    private final SocketNotificationEmitter socketNotificationEmitter;

    public NotificationServiceImpl(
            NotificationRepository notificationRepository,
            NotificationMapper notificationMapper,
            SecurityUtils securityUtils,
            RbacService rbacService,
            AuditService auditService,
            SocketNotificationEmitter socketNotificationEmitter) {
        this.notificationRepository = notificationRepository;
        this.notificationMapper = notificationMapper;
        this.securityUtils = securityUtils;
        this.rbacService = rbacService;
        this.auditService = auditService;
        this.socketNotificationEmitter = socketNotificationEmitter;
    }

    @Override
    @Transactional(readOnly = true)
    public List<NotificationResponse> listNotifications(String resolved) {
        User user = securityUtils.currentUser();
        securityUtils.assertActiveActor(user);
        assertCanReceiveNotifications(user);
        boolean includeResolved = "all".equalsIgnoreCase(resolved == null ? "" : resolved.trim());
        List<Notification> rows = notificationsListQuery(user, includeResolved);
        return rows.stream().limit(200).map(n -> notificationMapper.toResponse(n, user)).toList();
    }

    @Override
    @Transactional
    public NotificationReadResponse markNotificationRead(Integer notifId) {
        User user = securityUtils.currentUser();
        securityUtils.assertActiveActor(user);
        assertCanReceiveNotifications(user);
        Notification notification = notificationForActor(user, notifId);
        if (notification == null) {
            throw new NotFoundException("Introuvable");
        }
        if (!Boolean.TRUE.equals(notification.getIsRead())) {
            notification.setIsRead(true);
            auditService.writeAuditLog(
                    user.getId(),
                    "notification_read",
                    "notification",
                    String.valueOf(notification.getId()),
                    Map.of("id", notification.getId()));
            socketNotificationEmitter.emitRead(notification);
        }
        return NotificationReadResponse.builder().id(notification.getId()).isRead(true).build();
    }

    @Override
    @Transactional
    public NotificationReadAllResponse markAllRead() {
        User user = securityUtils.currentUser();
        securityUtils.assertActiveActor(user);
        assertCanReceiveNotifications(user);
        List<Notification> notifications = unreadNotificationsForActor(user);
        for (Notification notification : notifications) {
            notification.setIsRead(true);
        }
        auditService.writeAuditLog(user.getId(), "notifications_read_all", "notification", "all", Map.of());
        return NotificationReadAllResponse.builder()
                .message("Toutes les notifications ont été marquées comme lues.")
                .build();
    }

    private void assertCanReceiveNotifications(User user) {
        if (!rbacService.canReceiveNotifications(user)) {
            throw new ForbiddenException("Les notifications sont réservées aux validateurs et administrateurs.");
        }
    }

    private List<Notification> notificationsListQuery(User user, boolean includeResolved) {
        if (rbacService.isAdmin(user)) {
            return notificationRepository.findAdminNotifications(user.getId(), includeResolved).stream()
                    .limit(600)
                    .toList();
        }
        List<Notification> rows = includeResolved
                ? notificationRepository.findByRecipientIdOrderByIdDesc(user.getId())
                : notificationRepository.findByRecipientIdAndIsResolvedFalseOrderByIdDesc(user.getId());
        return rows.stream().limit(600).toList();
    }

    private Notification notificationForActor(User user, Integer notifId) {
        if (rbacService.isAdmin(user)) {
            return notificationRepository.findAdminNotifications(user.getId(), true).stream()
                    .filter(n -> n.getId().equals(notifId))
                    .findFirst()
                    .orElse(null);
        }
        return notificationRepository.findByIdAndRecipientId(notifId, user.getId()).orElse(null);
    }

    private List<Notification> unreadNotificationsForActor(User user) {
        if (rbacService.isAdmin(user)) {
            return notificationRepository.findAdminNotifications(user.getId(), false).stream()
                    .filter(n -> !Boolean.TRUE.equals(n.getIsRead()))
                    .toList();
        }
        return notificationRepository.findByRecipientIdAndIsReadFalseAndIsResolvedFalse(user.getId());
    }
}

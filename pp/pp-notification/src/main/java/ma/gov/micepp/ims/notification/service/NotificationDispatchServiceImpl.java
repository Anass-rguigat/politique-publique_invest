package ma.gov.micepp.ims.notification.service;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import ma.gov.micepp.ims.audit.service.AuditService;
import ma.gov.micepp.ims.cncpp.common.ActivityType;
import ma.gov.micepp.ims.domain.entity.Notification;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.notification.repository.NotificationRepository;
import ma.gov.micepp.ims.notification.support.SocketNotificationEmitter;
import ma.gov.micepp.ims.user.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
public class NotificationDispatchServiceImpl implements NotificationDispatchService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final AuditService auditService;
    private final SocketNotificationEmitter socketNotificationEmitter;

    public NotificationDispatchServiceImpl(
            NotificationRepository notificationRepository,
            UserRepository userRepository,
            AuditService auditService,
            SocketNotificationEmitter socketNotificationEmitter) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.auditService = auditService;
        this.socketNotificationEmitter = socketNotificationEmitter;
    }

    @Override
    public String entityTypePhase1(String activityType) {
        return "phase1:" + activityType;
    }

    @Override
    public String entityTypePhase2(String kind) {
        return "phase2:" + kind;
    }

    @Override
    public String entityTypePhase3Checklist() {
        return ActivityType.CHECKLIST_ADOPTION.entityType();
    }

    @Override
    public String entityTypeObsIndicateur() {
        return "obs:indicateur";
    }

    @Override
    @Transactional
    public void notifyValidatorsPendingReview(
            User creator,
            Integer departmentId,
            String entityType,
            Integer entityId,
            String creatorDisplay,
            String detailSuffix) {
        ActivityType type = activityTypeFromEntityType(entityType);
        if (type == null && !entityTypeObsIndicateur().equals(entityType)) {
            return;
        }
        String label = type != null ? type.label() : "Indicateur politique";
        String pub = type != null ? type.publicId(entityId) : ("IND-" + entityId);
        String who = creatorDisplay == null || creatorDisplay.isBlank()
                ? (creator.getFullName() != null ? creator.getFullName() : creator.getUsername())
                : creatorDisplay.strip();
        String message = label + " " + pub + " — en attente de validation (" + who + ").";
        if (detailSuffix != null && !detailSuffix.isBlank()) {
            message = message + " " + detailSuffix.strip();
        }
        if (message.length() > 255) {
            message = message.substring(0, 255);
        }

        if (departmentId == null) {
            log.warn("notifyValidatorsPendingReview skipped: departmentId is null (entity {} #{})", entityType, entityId);
            return;
        }
        List<User> validators = userRepository.findActiveValidatorsByDepartment(departmentId);
        if (validators.isEmpty()) {
            log.warn(
                    "notifyValidatorsPendingReview: no active VALIDATOR in department {} (entity {} #{})",
                    departmentId,
                    entityType,
                    entityId);
            return;
        }
        for (User validator : validators) {
            if (validator.getId().equals(creator.getId())) {
                continue;
            }
            Optional<Notification> existing = notificationRepository
                    .findFirstByRecipientIdAndEntityTypeAndEntityIdAndIsResolvedFalse(
                            validator.getId(), entityType, entityId);
            if (existing.isPresent()) {
                Notification n = existing.get();
                n.setMessage(message);
                n.setIsRead(false);
                n.setActorUserId(creator.getId());
                notificationRepository.save(n);
                socketNotificationEmitter.emitNew(n);
                continue;
            }
            Notification n = new Notification();
            n.setRecipientId(validator.getId());
            n.setActorUserId(creator.getId());
            n.setDepartmentId(departmentId);
            n.setEntityType(entityType);
            n.setEntityId(entityId);
            n.setMessage(message);
            notificationRepository.save(n);
            socketNotificationEmitter.emitNew(n);
            auditService.writeAuditLog(
                    creator.getId(),
                    "notification_created",
                    "notification",
                    String.valueOf(n.getId()),
                    Map.of(
                            "entity_type", entityType,
                            "entity_id", entityId,
                            "recipient_id", validator.getId()));
        }
    }

    @Override
    @Transactional
    public void notifyAdminsSubmissionReadyToPublish(
            String entityType, Integer entityId, Integer departmentId, User actor, String activityLabel) {
        ActivityType type = activityTypeFromEntityType(entityType);
        String pub = type != null ? type.publicId(entityId) : String.valueOf(entityId);
        boolean publishable = type != null
                && ("interdependances".equals(type.slug())
                        || "parties-prenantes".equals(type.slug())
                        || "risques".equals(type.slug()));
        String message = (activityLabel != null ? activityLabel : "Saisie")
                + " "
                + pub
                + (publishable ? " — validée, prête à publier." : " — validée.");
        if (message.length() > 255) {
            message = message.substring(0, 255);
        }
        for (User admin : userRepository.findActiveAdmins()) {
            createIfAbsent(admin.getId(), actor.getId(), departmentId, entityType, entityId, message);
        }
    }

    @Override
    @Transactional
    public void notifyAdminsIndicatorReadyToPublish(
            Integer entityId, Integer departmentId, User actor, String title) {
        String label = (title == null || title.isBlank()) ? "Indicateur" : "Indicateur « " + title.strip() + " »";
        notifyAdminsSubmissionReadyToPublish(entityTypeObsIndicateur(), entityId, departmentId, actor, label);
    }

    @Override
    @Transactional
    public void notifyCreatorIndicatorDecision(
            Integer creatorId,
            Integer departmentId,
            Integer entityId,
            boolean approved,
            String reason,
            User actor) {
        notifyCreatorSubmissionDecision(
                creatorId,
                departmentId,
                entityTypeObsIndicateur(),
                entityId,
                approved,
                reason,
                actor,
                "Indicateur",
                approved);
    }

    @Override
    @Transactional
    public void notifyCreatorSubmissionDecision(
            Integer creatorId,
            Integer departmentId,
            String entityType,
            Integer entityId,
            boolean approved,
            String reason,
            User actor,
            String activityLabel,
            boolean awaitingPublish) {
        ActivityType type = activityTypeFromEntityType(entityType);
        String pub = type != null ? type.publicId(entityId) : String.valueOf(entityId);
        String label = activityLabel != null ? activityLabel : "Saisie";
        String message = approved
                ? label + " " + pub + " — validée" + (awaitingPublish ? " (publication en attente)." : ".")
                : label
                        + " "
                        + pub
                        + " — rejetée. Motif : "
                        + (reason == null ? "" : reason)
                        + " Modifiez la saisie pour la renvoyer en validation.";
        if (message.length() > 255) {
            message = message.substring(0, 255);
        }
        createIfAbsent(creatorId, actor.getId(), departmentId, entityType, entityId, message);
    }

    @Override
    @Transactional
    public void resolvePendingNotifications(String entityType, Integer entityId, Integer actorUserId) {
        List<Notification> rows =
                notificationRepository.findByEntityTypeAndEntityIdAndIsResolvedFalse(entityType, entityId);
        Instant now = Instant.now();
        for (Notification n : rows) {
            n.setIsResolved(true);
            n.setResolvedAt(now);
            if (actorUserId != null) {
                auditService.writeAuditLog(
                        actorUserId,
                        "notification_resolved",
                        "notification",
                        String.valueOf(n.getId()),
                        Map.of("entity_type", entityType, "entity_id", entityId));
            }
            socketNotificationEmitter.emitResolved(n);
        }
        notificationRepository.saveAll(rows);
    }

    @Override
    @Transactional
    public void resolvePendingNotificationsForRecipient(
            String entityType, Integer entityId, Integer recipientId, Integer actorUserId) {
        List<Notification> rows = notificationRepository.findByEntityTypeAndEntityIdAndRecipientIdAndIsResolvedFalse(
                entityType, entityId, recipientId);
        Instant now = Instant.now();
        for (Notification n : rows) {
            n.setIsResolved(true);
            n.setResolvedAt(now);
            if (actorUserId != null) {
                auditService.writeAuditLog(
                        actorUserId,
                        "notification_resolved",
                        "notification",
                        String.valueOf(n.getId()),
                        Map.of(
                                "entity_type", entityType,
                                "entity_id", entityId,
                                "recipient_id", recipientId));
            }
            socketNotificationEmitter.emitResolved(n);
        }
        notificationRepository.saveAll(rows);
    }

    private void createIfAbsent(
            Integer recipientId,
            Integer actorUserId,
            Integer departmentId,
            String entityType,
            Integer entityId,
            String message) {
        Optional<Notification> existing = notificationRepository
                .findFirstByRecipientIdAndEntityTypeAndEntityIdAndIsResolvedFalse(recipientId, entityType, entityId);
        if (existing.isPresent()) {
            Notification n = existing.get();
            n.setMessage(message);
            n.setIsRead(false);
            n.setActorUserId(actorUserId);
            notificationRepository.save(n);
            socketNotificationEmitter.emitNew(n);
            return;
        }
        Notification n = new Notification();
        n.setRecipientId(recipientId);
        n.setActorUserId(actorUserId);
        n.setDepartmentId(departmentId);
        n.setEntityType(entityType);
        n.setEntityId(entityId);
        n.setMessage(message);
        notificationRepository.save(n);
        socketNotificationEmitter.emitNew(n);
    }

    private ActivityType activityTypeFromEntityType(String entityType) {
        for (ActivityType t : ActivityType.values()) {
            if (t.entityType().equals(entityType)) {
                return t;
            }
        }
        return null;
    }
}

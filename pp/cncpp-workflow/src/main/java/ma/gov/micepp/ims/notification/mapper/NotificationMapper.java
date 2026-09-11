package ma.gov.micepp.ims.notification.mapper;

import ma.gov.micepp.ims.common.security.RbacService;
import ma.gov.micepp.ims.common.util.DateTimeUtil;
import ma.gov.micepp.ims.department.repository.DepartmentRepository;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.domain.entity.Notification;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.notification.dto.NotificationResponse;
import ma.gov.micepp.ims.notification.support.NotificationEntityMeta;
import ma.gov.micepp.ims.user.repository.UserRepository;
import org.springframework.stereotype.Component;

@Component
public class NotificationMapper {

    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final RbacService rbacService;

    public NotificationMapper(
            DepartmentRepository departmentRepository, UserRepository userRepository, RbacService rbacService) {
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
        this.rbacService = rbacService;
    }

    public NotificationResponse toResponse(Notification notification, User viewer) {
        User actor = notification.getActor();
        if (actor == null && notification.getActorUserId() != null) {
            actor = userRepository.findById(notification.getActorUserId()).orElse(null);
        }
        String actorName = null;
        if (actor != null) {
            String candidate = actor.getFullName() != null ? actor.getFullName() : actor.getUsername();
            actorName = candidate == null ? null : candidate.strip();
            if (actorName != null && actorName.isEmpty()) {
                actorName = null;
            }
        }
        Department department = notification.getDepartmentId() == null
                ? null
                : departmentRepository.findById(notification.getDepartmentId()).orElse(null);

        NotificationResponse.NotificationResponseBuilder builder = NotificationResponse.builder()
                .id(notification.getId())
                .departmentId(notification.getDepartmentId())
                .departmentName(department == null ? null : department.getName())
                .departmentAbbr(department == null ? null : department.getAbbr())
                .entityType(notification.getEntityType())
                .entityId(notification.getEntityId())
                .publicId(NotificationEntityMeta.publicIdFor(notification.getEntityType(), notification.getEntityId()))
                .linkPath(NotificationEntityMeta.notificationLinkPath(
                        notification.getEntityType(), notification.getEntityId()))
                .objectLabel(NotificationEntityMeta.notificationObjectLabelFr(
                        notification.getEntityType(), notification.getEntityId()))
                .message(notification.getMessage())
                .isRead(notification.getIsRead())
                .isResolved(notification.getIsResolved())
                .createdAt(DateTimeUtil.toIso(notification.getCreatedAt()))
                .actorUserId(notification.getActorUserId())
                .actorFullName(actorName)
                .actorUsername(actor == null ? null : actor.getUsername());

        if (viewer != null && rbacService.isAdmin(viewer)) {
            User recipient = userRepository.findById(notification.getRecipientId()).orElse(null);
            builder.recipientId(notification.getRecipientId())
                    .recipientUsername(recipient == null ? null : recipient.getUsername())
                    .recipientFullName(recipient == null ? null : recipient.getFullName());
        }
        return builder.build();
    }
}

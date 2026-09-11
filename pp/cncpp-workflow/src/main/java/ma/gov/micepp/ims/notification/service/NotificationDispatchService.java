package ma.gov.micepp.ims.notification.service;

import ma.gov.micepp.ims.domain.entity.User;

public interface NotificationDispatchService {

    String entityTypePhase1(String activityType);

    String entityTypePhase2(String kind);

    String entityTypePhase3Checklist();

    String entityTypeObsIndicateur();

    void notifyValidatorsPendingReview(
            User creator,
            Integer departmentId,
            String entityType,
            Integer entityId,
            String creatorDisplay,
            String detailSuffix);

    void notifyAdminsSubmissionReadyToPublish(
            String entityType, Integer entityId, Integer departmentId, User actor, String activityLabel);

    void notifyAdminsIndicatorReadyToPublish(
            Integer entityId, Integer departmentId, User actor, String title);

    void notifyCreatorSubmissionDecision(
            Integer creatorId,
            Integer departmentId,
            String entityType,
            Integer entityId,
            boolean approved,
            String reason,
            User actor,
            String activityLabel,
            boolean awaitingPublish);

    void notifyCreatorIndicatorDecision(
            Integer creatorId,
            Integer departmentId,
            Integer entityId,
            boolean approved,
            String reason,
            User actor);

    void resolvePendingNotifications(String entityType, Integer entityId, Integer actorUserId);

    void resolvePendingNotificationsForRecipient(
            String entityType, Integer entityId, Integer recipientId, Integer actorUserId);
}

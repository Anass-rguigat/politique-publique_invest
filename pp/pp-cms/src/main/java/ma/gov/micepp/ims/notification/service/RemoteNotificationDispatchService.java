package ma.gov.micepp.ims.notification.service;

import java.util.LinkedHashMap;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import ma.gov.micepp.ims.domain.entity.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

/**
 * Forwards notification dispatch to pp-notification (single DB + Socket.IO).
 */
@Slf4j
@Service
@Primary
public class RemoteNotificationDispatchService implements NotificationDispatchService {

    private final NotificationDispatchService localFallback;
    private final RestClient restClient;
    private final String internalToken;
    private final boolean remoteEnabled;

    public RemoteNotificationDispatchService(
            NotificationDispatchServiceImpl localFallback,
            @Value("${app.notification-service.url:http://127.0.0.1:8097}") String baseUrl,
            @Value("${app.internal-token:dev-internal-pp}") String internalToken,
            @Value("${app.notification-service.remote-enabled:true}") boolean remoteEnabled) {
        this.localFallback = localFallback;
        this.internalToken = internalToken;
        this.remoteEnabled = remoteEnabled;
        this.restClient = RestClient.builder().baseUrl(baseUrl).build();
    }

    @Override
    public String entityTypePhase1(String activityType) {
        return localFallback.entityTypePhase1(activityType);
    }

    @Override
    public String entityTypePhase2(String kind) {
        return localFallback.entityTypePhase2(kind);
    }

    @Override
    public String entityTypePhase3Checklist() {
        return localFallback.entityTypePhase3Checklist();
    }

    @Override
    public String entityTypeObsIndicateur() {
        return localFallback.entityTypeObsIndicateur();
    }

    @Override
    public void notifyValidatorsPendingReview(
            User creator,
            Integer departmentId,
            String entityType,
            Integer entityId,
            String creatorDisplay,
            String detailSuffix) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("creatorId", creator.getId());
        body.put("departmentId", departmentId);
        body.put("entityType", entityType);
        body.put("entityId", entityId);
        body.put("creatorDisplay", creatorDisplay == null ? "" : creatorDisplay);
        body.put("detailSuffix", detailSuffix == null ? "" : detailSuffix);
        post("/api/internal/notifications/validators-pending-review", body);
    }

    @Override
    public void notifyAdminsSubmissionReadyToPublish(
            String entityType, Integer entityId, Integer departmentId, User actor, String activityLabel) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("entityType", entityType);
        body.put("entityId", entityId);
        body.put("departmentId", departmentId);
        body.put("actorId", actor.getId());
        body.put("activityLabel", activityLabel == null ? "" : activityLabel);
        post("/api/internal/notifications/admins-submission-ready", body);
    }

    @Override
    public void notifyAdminsIndicatorReadyToPublish(
            Integer entityId, Integer departmentId, User actor, String title) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("entityId", entityId);
        body.put("departmentId", departmentId);
        body.put("actorId", actor.getId());
        body.put("title", title == null ? "" : title);
        post("/api/internal/notifications/admins-ready-to-publish", body);
    }

    @Override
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
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("creatorId", creatorId);
        body.put("departmentId", departmentId);
        body.put("entityType", entityType);
        body.put("entityId", entityId);
        body.put("approved", approved);
        body.put("reason", reason == null ? "" : reason);
        body.put("actorId", actor.getId());
        body.put("activityLabel", activityLabel == null ? "" : activityLabel);
        body.put("awaitingPublish", awaitingPublish);
        post("/api/internal/notifications/creator-decision", body);
    }

    @Override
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
    public void resolvePendingNotifications(String entityType, Integer entityId, Integer actorUserId) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("entityType", entityType);
        body.put("entityId", entityId);
        if (actorUserId != null) {
            body.put("actorUserId", actorUserId);
        }
        post("/api/internal/notifications/resolve", body);
    }

    @Override
    public void resolvePendingNotificationsForRecipient(
            String entityType, Integer entityId, Integer recipientId, Integer actorUserId) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("entityType", entityType);
        body.put("entityId", entityId);
        body.put("recipientId", recipientId);
        if (actorUserId != null) {
            body.put("actorUserId", actorUserId);
        }
        post("/api/internal/notifications/resolve-recipient", body);
    }

    private void post(String path, Map<String, Object> body) {
        if (!remoteEnabled) {
            log.warn("Notification remote disabled, skipping {}", path);
            return;
        }
        try {
            restClient.post()
                    .uri(path)
                    .header("X-Internal-Token", internalToken)
                    .body(body)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            log.error("Notification remote call failed ({}): {}", path, ex.toString());
        }
    }
}

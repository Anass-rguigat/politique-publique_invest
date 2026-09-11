package ma.gov.micepp.ims.notification.controller;

import java.util.Map;
import lombok.RequiredArgsConstructor;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.notification.service.NotificationDispatchService;
import ma.gov.micepp.ims.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * S2S dispatch entrypoint — notifications are persisted here (pp_notification_db) and pushed via Socket.IO.
 */
@RestController
@RequestMapping("/api/internal/notifications")
@RequiredArgsConstructor
public class InternalNotificationDispatchController {

    private final NotificationDispatchService notificationDispatchService;
    private final UserRepository userRepository;

    @Value("${app.internal-token:dev-internal-pp}")
    private String internalToken;

    @PostMapping("/validators-pending-review")
    public Map<String, Object> validatorsPendingReview(
            @RequestHeader("X-Internal-Token") String token, @RequestBody Map<String, Object> body) {
        assertToken(token);
        User creator = requireUser(toInt(body.get("creatorId")));
        notificationDispatchService.notifyValidatorsPendingReview(
                creator,
                intOrNull(body.get("departmentId")),
                str(body.get("entityType")),
                toInt(body.get("entityId")),
                str(body.get("creatorDisplay")),
                str(body.get("detailSuffix")));
        return Map.of("ok", true);
    }

    @PostMapping("/creator-decision")
    public Map<String, Object> creatorDecision(
            @RequestHeader("X-Internal-Token") String token, @RequestBody Map<String, Object> body) {
        assertToken(token);
        User actor = requireUser(toInt(body.get("actorId")));
        notificationDispatchService.notifyCreatorSubmissionDecision(
                toInt(body.get("creatorId")),
                intOrNull(body.get("departmentId")),
                str(body.get("entityType")),
                toInt(body.get("entityId")),
                bool(body.get("approved")),
                str(body.get("reason")),
                actor,
                str(body.get("activityLabel")),
                bool(body.get("awaitingPublish")));
        return Map.of("ok", true);
    }

    @PostMapping("/admins-ready-to-publish")
    public Map<String, Object> adminsReady(
            @RequestHeader("X-Internal-Token") String token, @RequestBody Map<String, Object> body) {
        assertToken(token);
        User actor = requireUser(toInt(body.get("actorId")));
        notificationDispatchService.notifyAdminsIndicatorReadyToPublish(
                toInt(body.get("entityId")), intOrNull(body.get("departmentId")), actor, str(body.get("title")));
        return Map.of("ok", true);
    }

    @PostMapping("/admins-submission-ready")
    public Map<String, Object> adminsSubmissionReady(
            @RequestHeader("X-Internal-Token") String token, @RequestBody Map<String, Object> body) {
        assertToken(token);
        User actor = requireUser(toInt(body.get("actorId")));
        notificationDispatchService.notifyAdminsSubmissionReadyToPublish(
                str(body.get("entityType")),
                toInt(body.get("entityId")),
                intOrNull(body.get("departmentId")),
                actor,
                str(body.get("activityLabel")));
        return Map.of("ok", true);
    }

    @PostMapping("/resolve")
    public Map<String, Object> resolve(
            @RequestHeader("X-Internal-Token") String token, @RequestBody Map<String, Object> body) {
        assertToken(token);
        notificationDispatchService.resolvePendingNotifications(
                str(body.get("entityType")), toInt(body.get("entityId")), intOrNull(body.get("actorUserId")));
        return Map.of("ok", true);
    }

    @PostMapping("/resolve-recipient")
    public Map<String, Object> resolveRecipient(
            @RequestHeader("X-Internal-Token") String token, @RequestBody Map<String, Object> body) {
        assertToken(token);
        notificationDispatchService.resolvePendingNotificationsForRecipient(
                str(body.get("entityType")),
                toInt(body.get("entityId")),
                toInt(body.get("recipientId")),
                intOrNull(body.get("actorUserId")));
        return Map.of("ok", true);
    }

    private void assertToken(String token) {
        if (token == null || !internalToken.equals(token)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid internal token");
        }
    }

    private User requireUser(int id) {
        return userRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "User not found"));
    }

    private static int toInt(Object v) {
        return Integer.parseInt(String.valueOf(v));
    }

    private static Integer intOrNull(Object v) {
        if (v == null || String.valueOf(v).isBlank() || "null".equalsIgnoreCase(String.valueOf(v))) {
            return null;
        }
        return Integer.parseInt(String.valueOf(v));
    }

    private static String str(Object v) {
        return v == null ? null : String.valueOf(v);
    }

    private static boolean bool(Object v) {
        return v != null && Boolean.parseBoolean(String.valueOf(v));
    }
}

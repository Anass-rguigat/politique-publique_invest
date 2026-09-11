package ma.gov.micepp.ims.notification.dto;

import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class NotificationResponse {

    Integer id;
    Integer departmentId;
    String departmentName;
    String departmentAbbr;
    String entityType;
    Integer entityId;
    String publicId;
    String linkPath;
    String objectLabel;
    String message;
    Boolean isRead;
    Boolean isResolved;
    String createdAt;
    Integer actorUserId;
    String actorFullName;
    String actorUsername;
    Integer recipientId;
    String recipientUsername;
    String recipientFullName;
}

package ma.gov.micepp.ims.notification.dto;

import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class NotificationReadAllResponse {

    String message;
}

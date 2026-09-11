package ma.gov.micepp.ims.audit.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.Map;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class AuditLogResponse {

    Integer id;

    @JsonProperty("user_id")
    Integer userId;

    AuditLogUserSnapshot user;
    String action;

    @JsonProperty("entity_type")
    String entityType;

    @JsonProperty("entity_id")
    String entityId;

    String timestamp;
    Map<String, Object> meta;
}

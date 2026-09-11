package ma.gov.micepp.ims.audit.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class AuditLogFiltersResponse {

    @JsonProperty("entity_types")
    List<String> entityTypes;

    List<String> actions;

    @JsonProperty("known_entity_types")
    List<String> knownEntityTypes;

    @JsonProperty("known_actions")
    List<String> knownActions;
}

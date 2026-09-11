package ma.gov.micepp.ims.audit.dto;

import java.util.List;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class AuditLogFiltersResponse {

    List<String> entityTypes;
    List<String> actions;
    List<String> knownEntityTypes;
    List<String> knownActions;
}

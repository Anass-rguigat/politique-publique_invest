package ma.gov.micepp.ims.common.exception;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.Map;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ErrorResponse {

    String error;
    String code;
    Map<String, Object> details;
    Map<String, String> fieldErrors;
}

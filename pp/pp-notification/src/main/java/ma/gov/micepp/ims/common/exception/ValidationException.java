package ma.gov.micepp.ims.common.exception;

import java.util.Map;
import lombok.Getter;

@Getter
public class ValidationException extends RuntimeException {

    private final Map<String, String> fieldErrors;
    private final String code;

    public ValidationException(String message) {
        this(message, null, null);
    }

    public ValidationException(String message, Map<String, String> fieldErrors) {
        this(message, null, fieldErrors);
    }

    public ValidationException(String message, String code, Map<String, String> fieldErrors) {
        super(message);
        this.code = code;
        this.fieldErrors = fieldErrors;
    }
}

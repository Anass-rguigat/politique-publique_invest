package ma.gov.micepp.ims.common.exception;

import java.util.Map;

public class UnprocessableEntityException extends RuntimeException {

    private final String code;
    private final Map<String, ?> fieldErrors;

    public UnprocessableEntityException(String message, String code, Map<String, ?> fieldErrors) {
        super(message);
        this.code = code;
        this.fieldErrors = fieldErrors;
    }

    public String getCode() {
        return code;
    }

    public Map<String, ?> getFieldErrors() {
        return fieldErrors;
    }
}

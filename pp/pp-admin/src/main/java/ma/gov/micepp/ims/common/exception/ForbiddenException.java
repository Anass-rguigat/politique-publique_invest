package ma.gov.micepp.ims.common.exception;

import lombok.Getter;

@Getter
public class ForbiddenException extends RuntimeException {

    private final String code;

    public ForbiddenException() {
        this("Accès refusé");
    }

    public ForbiddenException(String message) {
        this(message, "forbidden");
    }

    public ForbiddenException(String message, String code) {
        super(message);
        this.code = code;
    }
}

package ma.gov.micepp.ims.common.web;

import java.util.Map;

public record ApiErrorResponse(String error, String code, Map<String, ?> fieldErrors, String details) {

    public static ApiErrorResponse of(String error) {
        return new ApiErrorResponse(error, null, null, null);
    }

    public static ApiErrorResponse of(String error, String code) {
        return new ApiErrorResponse(error, code, null, null);
    }

    public static ApiErrorResponse of(String error, String code, Map<String, ?> fieldErrors) {
        return new ApiErrorResponse(error, code, fieldErrors, null);
    }
}

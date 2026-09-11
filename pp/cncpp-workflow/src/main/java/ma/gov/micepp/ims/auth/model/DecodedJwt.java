package ma.gov.micepp.ims.auth.model;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class DecodedJwt {

    private final String subject;
    private final String jti;
    private final int tokenVersion;
    private final String type;
    private final String csrf;
}

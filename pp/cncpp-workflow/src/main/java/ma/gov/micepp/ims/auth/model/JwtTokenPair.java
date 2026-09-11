package ma.gov.micepp.ims.auth.model;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class JwtTokenPair {

    private final String accessToken;
    private final String refreshToken;
    private final String refreshCsrf;
}

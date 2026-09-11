package ma.gov.micepp.ims.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@ConfigurationProperties(prefix = "ims")
public class ImsProperties {

    private Jwt jwt = new Jwt();
    private Cors cors = new Cors();
    private Uploads uploads = new Uploads();
    private Socket socket = new Socket();

    @Getter
    @Setter
    public static class Jwt {
        private String secretKey = "change-me-too";
        private int accessTokenExpirationMinutes = 15;
        private int refreshTokenExpirationDays = 7;
        private boolean cookieSecure = false;
        private String cookieSameSite = "Lax";
        private String refreshCookiePath = "/api/auth";
        private boolean cookieCsrfProtect = true;
        private String refreshCookieName = "refresh_token_cookie";
        private String refreshCsrfCookieName = "csrf_refresh_token";
        private String refreshCsrfCookiePath = "/";
        private String refreshCsrfHeaderName = "X-CSRF-TOKEN";
        private String sessionActiveCookieName = "ims_session_active";
    }

    @Getter
    @Setter
    public static class Cors {
        private List<String> allowedOrigins = new ArrayList<>();
    }

    @Getter
    @Setter
    public static class Uploads {
        private String obsRoot = "uploads/obs";
        private long documentMaxBytes = 52_428_800L;
    }

    @Getter
    @Setter
    public static class Socket {
        private boolean enabled = true;
        private int port = 5001;
    }
}

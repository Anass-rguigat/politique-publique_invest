package ma.gov.invest.bff.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.ArrayList;
import java.util.List;

@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private final Bff bff = new Bff();
    private final Cors cors = new Cors();

    public Bff getBff() {
        return bff;
    }

    public Cors getCors() {
        return cors;
    }

    public static class Bff {
        private String realm = "INVESTMENT-REALM";
        private String frontendUrl = "http://localhost:5174";
        private String postLogoutRedirectUri = "http://localhost:5174/";
        /** Public browser URL (gateway) — never the Docker service hostname. */
        private String loginUrl = "http://localhost:8080/invest/oauth2/authorization/keycloak";

        public String getRealm() {
            return realm;
        }

        public void setRealm(String realm) {
            this.realm = realm;
        }

        public String getFrontendUrl() {
            return frontendUrl;
        }

        public void setFrontendUrl(String frontendUrl) {
            this.frontendUrl = frontendUrl;
        }

        public String getPostLogoutRedirectUri() {
            return postLogoutRedirectUri;
        }

        public void setPostLogoutRedirectUri(String postLogoutRedirectUri) {
            this.postLogoutRedirectUri = postLogoutRedirectUri;
        }

        public String getLoginUrl() {
            return loginUrl;
        }

        public void setLoginUrl(String loginUrl) {
            this.loginUrl = loginUrl;
        }
    }

    public static class Cors {
        private List<String> allowedOrigins = new ArrayList<>();

        public List<String> getAllowedOrigins() {
            return allowedOrigins;
        }

        public void setAllowedOrigins(List<String> allowedOrigins) {
            this.allowedOrigins = allowedOrigins;
        }
    }
}

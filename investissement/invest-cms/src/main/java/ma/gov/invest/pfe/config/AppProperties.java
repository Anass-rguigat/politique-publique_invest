package ma.gov.invest.pfe.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@ConfigurationProperties(prefix = "app")
public class AppProperties {
    private Jwt jwt = new Jwt();
    private Portail portail = new Portail();

    @Getter
    @Setter
    public static class Jwt {
        private String secret;
        private long accessExpirationMs = 900_000;
        private long refreshExpirationMs = 604_800_000;
    }

    @Getter
    @Setter
    public static class Portail {
        private String fileUploadDir = "./uploads";
        private long version = 1;
    }
}

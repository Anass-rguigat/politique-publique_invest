package ma.gov.invest.pfe;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

import ma.gov.invest.pfe.config.AppProperties;
import ma.gov.invest.pfe.keycloak.KeycloakAdminProperties;

@SpringBootApplication
@EnableDiscoveryClient
@EnableConfigurationProperties({ AppProperties.class, KeycloakAdminProperties.class })
public class InvestMoroccoApplication {

    public static void main(String[] args) {
        SpringApplication.run(InvestMoroccoApplication.class, args);
    }
}

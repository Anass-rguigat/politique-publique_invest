package ma.gov.invest.bff;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.session.data.redis.config.annotation.web.http.EnableRedisHttpSession;

@SpringBootApplication
@EnableDiscoveryClient
@EnableAsync
@EnableRedisHttpSession(maxInactiveIntervalInSeconds = 1800)
@ConfigurationPropertiesScan
public class InvestmentBffApplication {
    public static void main(String[] args) {
        SpringApplication.run(InvestmentBffApplication.class, args);
    }
}

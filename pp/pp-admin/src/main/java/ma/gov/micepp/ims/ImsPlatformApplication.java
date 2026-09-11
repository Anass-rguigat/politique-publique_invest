package ma.gov.micepp.ims;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
@ConfigurationPropertiesScan
@org.springframework.kafka.annotation.EnableKafka
public class ImsPlatformApplication {

    public static void main(String[] args) {
        SpringApplication.run(ImsPlatformApplication.class, args);
    }
}

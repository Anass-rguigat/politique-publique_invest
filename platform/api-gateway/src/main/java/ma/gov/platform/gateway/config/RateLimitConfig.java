package ma.gov.platform.gateway.config;

import org.springframework.cloud.gateway.filter.ratelimit.KeyResolver;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpHeaders;
import reactor.core.publisher.Mono;

import java.util.Objects;

@Configuration
public class RateLimitConfig {

    /**
     * Default IP-based key (also used when YAML omits an explicit key-resolver).
     */
    @Bean
    @Primary
    KeyResolver ipKeyResolver() {
        return exchange -> {
            String forwarded = exchange.getRequest().getHeaders().getFirst("X-Forwarded-For");
            if (forwarded != null && !forwarded.isBlank()) {
                return Mono.just(forwarded.split(",")[0].trim());
            }
            var addr = exchange.getRequest().getRemoteAddress();
            String ip = addr != null && addr.getAddress() != null
                    ? addr.getAddress().getHostAddress()
                    : "unknown";
            return Mono.just(Objects.requireNonNullElse(ip, "unknown"));
        };
    }

    /**
     * Optional session-aware resolver for routes that reference #{@sessionKeyResolver}.
     */
    @Bean
    KeyResolver sessionKeyResolver() {
        return exchange -> {
            String cookie = exchange.getRequest().getHeaders().getFirst(HttpHeaders.COOKIE);
            if (cookie != null && cookie.contains("SESSION=")) {
                for (String part : cookie.split(";")) {
                    String trimmed = part.trim();
                    if (trimmed.startsWith("SESSION=")) {
                        return Mono.just("session:" + trimmed.substring("SESSION=".length()));
                    }
                }
            }
            return Mono.just("anonymous");
        };
    }
}

package ma.gov.platform.gateway.filter;

import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.net.URI;
import java.util.List;

/**
 * Downstream BFFs (lb://investment-bff, lb://pp-bff) often emit absolute
 * Location headers with the Docker service hostname. Browsers cannot resolve
 * those — rewrite to the public gateway host + /invest or /pp prefix.
 */
@Component
public class RewriteDownstreamLocationFilter implements GlobalFilter, Ordered {

    private static final List<Rewrite> RULES = List.of(
            new Rewrite("http://investment-bff:8083/", "http://localhost:8080/invest/"),
            new Rewrite("http://investment-bff:8083", "http://localhost:8080/invest"),
            new Rewrite("http://pp-bff:8082/", "http://localhost:8080/pp/"),
            new Rewrite("http://pp-bff:8082", "http://localhost:8080/pp")
    );

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        return chain.filter(exchange).then(Mono.fromRunnable(() -> rewrite(exchange.getResponse())));
    }

    private void rewrite(ServerHttpResponse response) {
        HttpStatusCode status = response.getStatusCode();
        if (status == null || !status.is3xxRedirection()) {
            return;
        }
        String location = response.getHeaders().getFirst(HttpHeaders.LOCATION);
        if (location == null || location.isBlank()) {
            return;
        }
        for (Rewrite rule : RULES) {
            if (location.startsWith(rule.from())) {
                String next = rule.to() + location.substring(rule.from().length());
                response.getHeaders().set(HttpHeaders.LOCATION, next);
                return;
            }
        }
        // Also handle host-only forms without explicit port if present
        try {
            URI uri = URI.create(location);
            String host = uri.getHost();
            if ("investment-bff".equalsIgnoreCase(host)) {
                String path = uri.getRawPath() == null ? "" : uri.getRawPath();
                String query = uri.getRawQuery() == null ? "" : "?" + uri.getRawQuery();
                response.getHeaders().set(HttpHeaders.LOCATION,
                        "http://localhost:8080/invest" + path + query);
            } else if ("pp-bff".equalsIgnoreCase(host)) {
                String path = uri.getRawPath() == null ? "" : uri.getRawPath();
                String query = uri.getRawQuery() == null ? "" : "?" + uri.getRawQuery();
                response.getHeaders().set(HttpHeaders.LOCATION,
                        "http://localhost:8080/pp" + path + query);
            }
        } catch (IllegalArgumentException ignored) {
            // leave Location unchanged
        }
    }

    @Override
    public int getOrder() {
        return Ordered.LOWEST_PRECEDENCE - 10;
    }

    private record Rewrite(String from, String to) {}
}

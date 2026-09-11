package ma.gov.platform.gateway.filter;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.UUID;

/**
 * Correlation / request IDs + security headers. Gateway does NOT authenticate users.
 * Never logs cookies, Authorization, or tokens.
 */
@Component
public class SecurityAndLoggingGlobalFilter implements GlobalFilter, Ordered {

    private static final Logger log = LoggerFactory.getLogger(SecurityAndLoggingGlobalFilter.class);
    public static final String CORRELATION_HEADER = "X-Correlation-ID";
    public static final String REQUEST_HEADER = "X-Request-ID";

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        long start = System.currentTimeMillis();
        ServerHttpRequest request = exchange.getRequest();

        String correlationId = headerOrNew(request.getHeaders(), CORRELATION_HEADER);
        String requestId = headerOrNew(request.getHeaders(), REQUEST_HEADER);

        ServerHttpRequest mutated = request.mutate()
                .header(CORRELATION_HEADER, correlationId)
                .header(REQUEST_HEADER, requestId)
                .build();

        ServerWebExchange enriched = exchange.mutate().request(mutated).build();

        enriched.getResponse().beforeCommit(() -> {
            HttpHeaders headers = enriched.getResponse().getHeaders();
            headers.putIfAbsent(CORRELATION_HEADER, List.of(correlationId));
            headers.putIfAbsent(REQUEST_HEADER, List.of(requestId));
            applySecurityHeaders(headers);
            return Mono.empty();
        });

        return chain.filter(enriched).doFinally(signal -> {
            long duration = System.currentTimeMillis() - start;
            var status = enriched.getResponse().getStatusCode();
            log.info("method={} path={} status={} durationMs={} clientIp={} correlationId={} requestId={}",
                    mutated.getMethod(),
                    mutated.getURI().getRawPath(),
                    status != null ? status.value() : "n/a",
                    duration,
                    clientIp(mutated),
                    correlationId,
                    requestId);
        });
    }

    private void applySecurityHeaders(HttpHeaders headers) {
        headers.putIfAbsent("X-Content-Type-Options", List.of("nosniff"));
        headers.putIfAbsent("X-Frame-Options", List.of("DENY"));
        headers.putIfAbsent("Referrer-Policy", List.of("no-referrer"));
        headers.putIfAbsent("Permissions-Policy", List.of("geolocation=(), microphone=(), camera=()"));
        headers.putIfAbsent("Cache-Control", List.of("no-store"));
        headers.putIfAbsent("Content-Security-Policy",
                List.of("default-src 'self'; frame-ancestors 'none'; base-uri 'self'"));
        headers.putIfAbsent("Strict-Transport-Security", List.of("max-age=0"));
        headers.remove("Server");
    }

    private String headerOrNew(HttpHeaders headers, String name) {
        String existing = headers.getFirst(name);
        if (existing != null && !existing.isBlank()) {
            return existing;
        }
        return UUID.randomUUID().toString();
    }

    private String clientIp(ServerHttpRequest request) {
        String forwarded = request.getHeaders().getFirst("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        if (request.getRemoteAddress() != null && request.getRemoteAddress().getAddress() != null) {
            return request.getRemoteAddress().getAddress().getHostAddress();
        }
        return "unknown";
    }

    @Override
    public int getOrder() {
        return -1;
    }
}

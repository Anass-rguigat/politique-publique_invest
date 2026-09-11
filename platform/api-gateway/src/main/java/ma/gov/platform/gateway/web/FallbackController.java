package ma.gov.platform.gateway.web;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

import java.util.Map;

/**
 * Circuit-breaker fallbacks must accept every HTTP method: failed POST/PUT/DELETE
 * are forwarded here; GET-only mappings produce 405/502 instead of a JSON body.
 */
@RestController
public class FallbackController {

    @RequestMapping(
            value = "/fallback/pp",
            method = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT,
                    RequestMethod.PATCH, RequestMethod.DELETE, RequestMethod.OPTIONS},
            produces = MediaType.APPLICATION_JSON_VALUE)
    public Mono<ResponseEntity<Map<String, Object>>> ppFallback() {
        return Mono.just(unavailable("PP BFF temporarily unavailable"));
    }

    @RequestMapping(
            value = "/fallback/invest",
            method = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT,
                    RequestMethod.PATCH, RequestMethod.DELETE, RequestMethod.OPTIONS},
            produces = MediaType.APPLICATION_JSON_VALUE)
    public Mono<ResponseEntity<Map<String, Object>>> investFallback() {
        return Mono.just(unavailable("Investment BFF temporarily unavailable"));
    }

    @RequestMapping(
            value = "/fallback/audit",
            method = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT,
                    RequestMethod.PATCH, RequestMethod.DELETE, RequestMethod.OPTIONS},
            produces = MediaType.APPLICATION_JSON_VALUE)
    public Mono<ResponseEntity<Map<String, Object>>> auditFallback() {
        return Mono.just(unavailable("Audit service temporarily unavailable"));
    }

    @RequestMapping(
            value = "/fallback/rag",
            method = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT,
                    RequestMethod.PATCH, RequestMethod.DELETE, RequestMethod.OPTIONS},
            produces = MediaType.APPLICATION_JSON_VALUE)
    public Mono<ResponseEntity<Map<String, Object>>> ragFallback() {
        return Mono.just(unavailable("Invest Morocco assistant temporarily unavailable"));
    }

    private static ResponseEntity<Map<String, Object>> unavailable(String message) {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                "status", HttpStatus.SERVICE_UNAVAILABLE.value(),
                "message", message,
                "fallback", true
        ));
    }
}

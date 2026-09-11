package ma.gov.micepp.ims.cncpp.publicapi;

import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/internal/cncpp/published")
public class InternalCncppPublishedController {

    private static final Set<String> KINDS = Set.of("interdependances", "parties-prenantes", "risques");

    private final CncppPublishedPublicService publishedPublicService;
    private final String internalToken;

    public InternalCncppPublishedController(
            CncppPublishedPublicService publishedPublicService,
            @Value("${app.internal-token:dev-internal-pp}") String internalToken) {
        this.publishedPublicService = publishedPublicService;
        this.internalToken = internalToken;
    }

    @GetMapping("/{kind}")
    public List<Map<String, Object>> list(
            @RequestHeader("X-Internal-Token") String token, @PathVariable String kind) {
        assertToken(token);
        return publishedPublicService.list(requireKind(kind));
    }

    @GetMapping("/{kind}/{policyKey}")
    public Map<String, Object> get(
            @RequestHeader("X-Internal-Token") String token,
            @PathVariable String kind,
            @PathVariable String policyKey) {
        assertToken(token);
        Map<String, Object> payload = publishedPublicService.get(requireKind(kind), policyKey);
        if (payload == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return payload;
    }

    private void assertToken(String token) {
        if (token == null || !internalToken.equals(token)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid internal token");
        }
    }

    private static String requireKind(String kind) {
        if (kind == null || !KINDS.contains(kind)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown kind");
        }
        return kind;
    }
}

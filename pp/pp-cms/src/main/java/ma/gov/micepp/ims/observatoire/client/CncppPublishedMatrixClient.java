package ma.gov.micepp.ims.observatoire.client;

import java.util.List;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Slf4j
@Component
public class CncppPublishedMatrixClient {

    private static final ParameterizedTypeReference<List<Map<String, Object>>> LIST_TYPE =
            new ParameterizedTypeReference<>() {};
    private static final ParameterizedTypeReference<Map<String, Object>> MAP_TYPE =
            new ParameterizedTypeReference<>() {};

    private final RestClient restClient;
    private final String internalToken;
    private final boolean enabled;

    public CncppPublishedMatrixClient(
            @Value("${app.cncpp-service.url:http://127.0.0.1:8095}") String baseUrl,
            @Value("${app.internal-token:dev-internal-pp}") String internalToken,
            @Value("${app.cncpp-service.remote-enabled:true}") boolean enabled) {
        this.restClient = RestClient.builder().baseUrl(baseUrl).build();
        this.internalToken = internalToken;
        this.enabled = enabled;
    }

    public List<Map<String, Object>> list(String kind) {
        if (!enabled) {
            return List.of();
        }
        try {
            List<Map<String, Object>> body = restClient
                    .get()
                    .uri("/api/internal/cncpp/published/{kind}", kind)
                    .header("X-Internal-Token", internalToken)
                    .retrieve()
                    .onStatus(HttpStatusCode::isError, (req, res) -> {
                        throw new IllegalStateException("HTTP " + res.getStatusCode());
                    })
                    .body(LIST_TYPE);
            return body == null ? List.of() : body;
        } catch (Exception ex) {
            log.warn("CNCPP published list unavailable ({}): {}", kind, ex.toString());
            return List.of();
        }
    }

    public Map<String, Object> get(String kind, String policyKey) {
        if (!enabled || policyKey == null || policyKey.isBlank()) {
            return null;
        }
        try {
            return restClient
                    .get()
                    .uri("/api/internal/cncpp/published/{kind}/{policyKey}", kind, policyKey)
                    .header("X-Internal-Token", internalToken)
                    .retrieve()
                    .onStatus(status -> status.value() == 404, (req, res) -> {})
                    .onStatus(status -> status.isError() && status.value() != 404, (req, res) -> {
                        throw new IllegalStateException("HTTP " + res.getStatusCode());
                    })
                    .body(MAP_TYPE);
        } catch (Exception ex) {
            log.warn("CNCPP published matrix unavailable ({}/{}): {}", kind, policyKey, ex.toString());
            return null;
        }
    }
}

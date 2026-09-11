package ma.gov.invest.pfe.client;

import java.util.Collections;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import lombok.extern.slf4j.Slf4j;

/**
 * Pulls catalog KPIs for the CMS admin dashboard (projects, référentiels, fiches…).
 */
@Slf4j
@Component
public class CatalogDashboardClient {

    private final RestClient restClient;
    private final String catalogBase;

    public CatalogDashboardClient(
        RestClient.Builder restClientBuilder,
        @Value("${app.downstream.catalog:http://127.0.0.1:8091}") String catalogBase) {
        this.restClient = restClientBuilder.build();
        this.catalogBase = catalogBase.replaceAll("/+$", "");
    }

    public Map<String, Object> fetchStats() {
        try {
            return restClient.get()
                .uri(catalogBase + "/api/admin/dashboard-stats")
                .headers(this::attachBearer)
                .retrieve()
                .body(new ParameterizedTypeReference<Map<String, Object>>() {});
        } catch (Exception ex) {
            log.warn("Catalog dashboard stats unavailable: {}", ex.toString());
            return Collections.emptyMap();
        }
    }

    private void attachBearer(HttpHeaders headers) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth instanceof JwtAuthenticationToken jwt) {
            headers.setBearerAuth(jwt.getToken().getTokenValue());
        }
    }
}

package ma.gov.invest.bff.web;

import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.OAuth2AuthorizeRequest;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientManager;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.util.StreamUtils;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Collections;
import java.util.Enumeration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * Routes Invest API calls to catalog / cms / simulator resource servers.
 * Relays Keycloak access token from Redis session when present — never to browser.
 */
@RestController
public class InvestApiProxyController {

    private static final Logger log = LoggerFactory.getLogger(InvestApiProxyController.class);

    private static final Set<String> HOP_BY_HOP = Set.of(
            "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
            "te", "trailers", "transfer-encoding", "upgrade", "host", "content-length", "expect"
    );

    private final RestClient restClient;
    private final OAuth2AuthorizedClientManager authorizedClientManager;
    private final ObjectMapper objectMapper;
    private final String catalogBase;
    private final String cmsBase;
    private final String simulatorBase;
    private final String ragBase;

    public InvestApiProxyController(
            OAuth2AuthorizedClientManager authorizedClientManager,
            ObjectMapper objectMapper,
            @Value("${app.downstream.catalog:http://127.0.0.1:8091}") String catalogBase,
            @Value("${app.downstream.cms:http://127.0.0.1:8092}") String cmsBase,
            @Value("${app.downstream.simulator:http://127.0.0.1:8093}") String simulatorBase,
            @Value("${app.downstream.rag:http://127.0.0.1:8100}") String ragBase) {
        this.authorizedClientManager = authorizedClientManager;
        this.objectMapper = objectMapper;
        this.catalogBase = catalogBase;
        this.cmsBase = cmsBase;
        this.simulatorBase = simulatorBase;
        this.ragBase = ragBase;
        HttpClient httpClient = HttpClient.newBuilder()
                .version(HttpClient.Version.HTTP_1_1)
                .connectTimeout(Duration.ofSeconds(10))
                .build();
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(httpClient);
        requestFactory.setReadTimeout(Duration.ofSeconds(180));
        this.restClient = RestClient.builder().requestFactory(requestFactory).build();
    }

    @RequestMapping(
            path = {
                    "/api/portail/**",
                    "/api/admin/**",
                    "/api/admin/rag-documents/**",
                    "/api/public/parcours/**",
                    "/api/data",
                    "/api/data/**",
                    "/api/calculate",
                    "/api/tpme/**",
                    "/api/simulateur/**",
                    "/api/health"
            },
            method = {
                    RequestMethod.GET,
                    RequestMethod.POST,
                    RequestMethod.PUT,
                    RequestMethod.PATCH,
                    RequestMethod.DELETE,
                    RequestMethod.OPTIONS
            })
    public ResponseEntity<byte[]> proxy(HttpServletRequest request) throws IOException {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return ResponseEntity.ok().build();
        }
        String path = servletApiPath(request);
        // Catalog/CMS/simulator each own a subset of référentiels — merge for admin selects.
        if ("GET".equalsIgnoreCase(request.getMethod())
                && path.replaceAll("/+$", "").endsWith("/api/admin/donnees/lookups")) {
            return mergeLookups();
        }
        String query = request.getQueryString();
        String base = resolveBase(path);
        String targetPath = resolveTargetPath(path);
        URI targetUri = buildTargetUri(base, targetPath, query);

        HttpMethod method = HttpMethod.valueOf(request.getMethod());
        // Always read the raw servlet stream (do not use @RequestBody — it breaks multipart).
        byte[] payload = StreamUtils.copyToByteArray(request.getInputStream());

        try {
            ResponseEntity<byte[]> primary = executeProxy(method, targetUri, payload, request, true);
            // Keep simulator read-model in sync with catalog for shared référentiels.
            // POST must mirror the catalog *response* (with generated id) so FKs stay aligned
            // (branche → secteur, activité → branche) in the TPME cascade.
            if (primary.getStatusCode().is2xxSuccessful()
                    && isReferentielMutation(method, path)
                    && catalogBase.equals(base)) {
                byte[] mirrorPayload = method == HttpMethod.POST && primary.getBody() != null && primary.getBody().length > 0
                        ? primary.getBody()
                        : payload;
                fanOutToSimulator(method, path, query, mirrorPayload, request);
            }
            // Types référentiel (banque / mécanismes) are edited on catalog but solutions
            // bancaires + bank-solutions portail read CMS — keep CMS type_referentiel aligned.
            if (primary.getStatusCode().is2xxSuccessful()
                    && isTypesReferentielMutation(method, path)
                    && catalogBase.equals(base)) {
                byte[] mirrorPayload = method == HttpMethod.POST && primary.getBody() != null && primary.getBody().length > 0
                        ? primary.getBody()
                        : payload;
                fanOutToCms(method, path, query, mirrorPayload, request);
            }
            return primary;
        } catch (Exception ex) {
            log.warn("Downstream proxy failed {} {}: {}", method, targetUri, ex.toString());
            String msg = "{\"error\":\"downstream_unavailable\",\"message\":\"Service métier temporairement indisponible\"}";
            return ResponseEntity.status(503)
                    .header(HttpHeaders.CONTENT_TYPE, "application/json")
                    .body(msg.getBytes(java.nio.charset.StandardCharsets.UTF_8));
        }
    }

    private ResponseEntity<byte[]> executeProxy(
            HttpMethod method,
            URI targetUri,
            byte[] payload,
            HttpServletRequest request,
            boolean allowRetry) {
        try {
            RestClient.RequestBodySpec spec = restClient.method(method).uri(targetUri);
            spec.headers(headers -> {
                copyHeaders(request, headers);
                attachBearer(headers);
                if (payload.length > 0) {
                    headers.setContentLength(payload.length);
                }
            });
            if (payload.length > 0 || method == HttpMethod.POST || method == HttpMethod.PUT || method == HttpMethod.PATCH) {
                spec.body(payload);
            }
            return spec.exchange((req, res) -> {
                byte[] bytes;
                try (InputStream in = res.getBody()) {
                    bytes = in != null ? in.readAllBytes() : new byte[0];
                }
                HttpHeaders out = new HttpHeaders();
                res.getHeaders().forEach((k, v) -> {
                    if (!HOP_BY_HOP.contains(k.toLowerCase(Locale.ROOT))) {
                        out.put(k, v);
                    }
                });
                return ResponseEntity.status(res.getStatusCode()).headers(out).body(bytes);
            });
        } catch (Exception ex) {
            // Brief retry for GET — CMS/catalog may still be warming after compose up.
            if (allowRetry && method == HttpMethod.GET) {
                log.info("Retrying GET once after downstream error {}: {}", targetUri, ex.toString());
                try {
                    Thread.sleep(400);
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                }
                return executeProxy(method, targetUri, payload, request, false);
            }
            throw ex;
        }
    }

    private static final Set<String> REFERENTIEL_SYNC = Set.of(
            "secteurs", "regions", "provinces", "branches", "activites", "metiers-avenir"
    );

    private boolean isReferentielMutation(HttpMethod method, String path) {
        if (method != HttpMethod.POST && method != HttpMethod.PUT
                && method != HttpMethod.PATCH && method != HttpMethod.DELETE) {
            return false;
        }
        String p = path.toLowerCase(Locale.ROOT).replaceAll("/+$", "");
        String prefix = "/api/admin/donnees/";
        if (!p.startsWith(prefix)) {
            return false;
        }
        String rest = p.substring(prefix.length());
        String root = rest.contains("/") ? rest.substring(0, rest.indexOf('/')) : rest;
        return REFERENTIEL_SYNC.contains(root);
    }

    private boolean isTypesReferentielMutation(HttpMethod method, String path) {
        if (method != HttpMethod.POST && method != HttpMethod.PUT
                && method != HttpMethod.PATCH && method != HttpMethod.DELETE) {
            return false;
        }
        String p = path.toLowerCase(Locale.ROOT).replaceAll("/+$", "");
        String prefix = "/api/admin/donnees/";
        if (!p.startsWith(prefix)) {
            return false;
        }
        String rest = p.substring(prefix.length());
        String root = rest.contains("/") ? rest.substring(0, rest.indexOf('/')) : rest;
        return "types-referentiel".equals(root);
    }

    private void fanOutToSimulator(
            HttpMethod method,
            String path,
            String query,
            byte[] payload,
            HttpServletRequest request) {
        fanOut(simulatorBase, method, path, query, payload, request, "Simulator");
    }

    private void fanOutToCms(
            HttpMethod method,
            String path,
            String query,
            byte[] payload,
            HttpServletRequest request) {
        fanOut(cmsBase, method, path, query, payload, request, "CMS");
    }

    private void fanOut(
            String targetBase,
            HttpMethod method,
            String path,
            String query,
            byte[] payload,
            HttpServletRequest request,
            String label) {
        URI targetUri = buildTargetUri(targetBase, path, query);
        try {
            RestClient.RequestBodySpec mirror = restClient.method(method).uri(targetUri);
            mirror.headers(headers -> {
                copyHeaders(request, headers);
                attachBearer(headers);
            });
            if (payload.length > 0 || method == HttpMethod.POST || method == HttpMethod.PUT || method == HttpMethod.PATCH) {
                mirror.body(payload);
            }
            mirror.exchange((req, res) -> {
                if (!res.getStatusCode().is2xxSuccessful()) {
                    log.warn("{} referentiel sync returned {} for {} {}",
                            label, res.getStatusCode().value(), method, path);
                }
                return null;
            });
        } catch (Exception ex) {
            log.warn("{} referentiel sync failed {} {}: {}", label, method, path, ex.toString());
        }
    }

    /**
     * Attach a fresh access token. Uses {@link OAuth2AuthorizedClientManager} so an expired
     * access token is refreshed via the refresh_token (same path as {@code /api/me}).
     * Loading only from {@code OAuth2AuthorizedClientService} left stale JWTs on the CMS hop
     * while the browser session cookie remained valid.
     */
    private void attachBearer(HttpHeaders headers) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (!(auth instanceof OAuth2AuthenticationToken oauth)) {
            return;
        }
        try {
            OAuth2AuthorizeRequest authorizeRequest = OAuth2AuthorizeRequest
                    .withClientRegistrationId(oauth.getAuthorizedClientRegistrationId())
                    .principal(oauth)
                    .build();
            OAuth2AuthorizedClient client = authorizedClientManager.authorize(authorizeRequest);
            if (client != null && client.getAccessToken() != null) {
                headers.setBearerAuth(client.getAccessToken().getTokenValue());
            }
        } catch (Exception ex) {
            log.debug("Unable to authorize OAuth2 client for proxy: {}", ex.toString());
        }
    }

    /**
     * Merge référentiel lookups from catalog (secteurs/regions/paliers/orgs/…), CMS and simulator.
     * Prefer non-empty lists so a missing table on one service does not wipe options.
     */
    private ResponseEntity<byte[]> mergeLookups() {
        Map<String, Object> merged = new LinkedHashMap<>();
        Map<String, Object> cmsPart = Map.of();
        for (String base : List.of(catalogBase, cmsBase, simulatorBase)) {
            Map<String, Object> part = fetchLookupsMap(base);
            if (cmsBase.equals(base)) {
                cmsPart = part;
            }
            mergePreferNonEmpty(merged, part);
        }
        preferCmsOwnedLookups(merged, cmsPart);
        try {
            byte[] body = objectMapper.writeValueAsBytes(merged);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_TYPE, "application/json")
                    .body(body);
        } catch (Exception ex) {
            log.warn("Failed to serialize merged lookups: {}", ex.toString());
            String msg = "{\"error\":\"lookups_unavailable\",\"message\":\"Référentiels temporairement indisponibles\"}";
            return ResponseEntity.status(503)
                    .header(HttpHeaders.CONTENT_TYPE, "application/json")
                    .body(msg.getBytes(StandardCharsets.UTF_8));
        }
    }

    private Map<String, Object> fetchLookupsMap(String base) {
        String target = base + "/api/admin/donnees/lookups";
        try {
            return restClient.get().uri(URI.create(target))
                    .headers(this::attachBearer)
                    .exchange((req, res) -> {
                        if (!res.getStatusCode().is2xxSuccessful()) {
                            log.warn("Lookups from {} -> {}", base, res.getStatusCode());
                            return Map.of();
                        }
                        try (InputStream in = res.getBody()) {
                            byte[] bytes = in != null ? in.readAllBytes() : new byte[0];
                            if (bytes.length == 0) {
                                return Map.of();
                            }
                            return objectMapper.readValue(bytes, new TypeReference<Map<String, Object>>() {});
                        }
                    });
        } catch (Exception ex) {
            log.warn("Lookups fetch failed from {}: {}", base, ex.toString());
            return Map.of();
        }
    }

    private static void mergePreferNonEmpty(Map<String, Object> target, Map<String, Object> source) {
        if (source == null || source.isEmpty()) {
            return;
        }
        for (Map.Entry<String, Object> e : source.entrySet()) {
            Object cur = target.get(e.getKey());
            Object next = e.getValue();
            if (cur == null || (isEmptyList(cur) && !isEmptyList(next))) {
                target.put(e.getKey(), next);
            }
        }
    }

    /**
     * Forms that persist on CMS must only offer CMS-known FKs (e-service/infra types, bank taxonomies).
     * Catalog may have newer rows before fan-out — preferring catalog here causes "Invalid reference".
     */
    private static final Set<String> CMS_PREFERRED_LOOKUP_KEYS = Set.of(
            "institutionBancaire", "produitBancaire", "typeBanque", "typeProduitBancaire",
            "typeEservice", "typeInfra"
    );

    private void preferCmsOwnedLookups(Map<String, Object> merged, Map<String, Object> cmsPart) {
        if (cmsPart == null || cmsPart.isEmpty()) {
            return;
        }
        for (String key : CMS_PREFERRED_LOOKUP_KEYS) {
            Object cmsVal = cmsPart.get(key);
            if (!isEmptyList(cmsVal)) {
                merged.put(key, cmsVal);
            }
        }
    }

    private static boolean isEmptyList(Object value) {
        return value instanceof List<?> list && list.isEmpty();
    }

    private void copyHeaders(HttpServletRequest request, HttpHeaders headers) {
        Enumeration<String> names = request.getHeaderNames();
        if (names == null) {
            return;
        }
        while (names.hasMoreElements()) {
            String name = names.nextElement();
            if (HOP_BY_HOP.contains(name.toLowerCase(Locale.ROOT))
                    || HttpHeaders.COOKIE.equalsIgnoreCase(name)
                    || HttpHeaders.AUTHORIZATION.equalsIgnoreCase(name)) {
                continue;
            }
            List<String> values = Collections.list(request.getHeaders(name));
            headers.put(name, values);
        }
    }

    String resolveBase(String path) {
        String p = path.toLowerCase(Locale.ROOT);

        if (p.startsWith("/api/data") || p.startsWith("/api/calculate")
                || p.startsWith("/api/tpme") || p.startsWith("/api/simulateur")
                || p.startsWith("/api/public/parcours")
                || p.startsWith("/api/admin/parcours")) {
            return simulatorBase;
        }
        if (p.startsWith("/api/admin/rag-documents")) {
            return ragBase;
        }
        if (p.startsWith("/api/admin/users") || p.startsWith("/api/admin/dashboard")) {
            return cmsBase;
        }
        if (p.startsWith("/api/admin/donnees/")) {
            String rest = p.substring("/api/admin/donnees/".length());
            // paliers + projets + organisations live on catalog (same DB as Projet FKs)
            if (startsWithAny(rest, "sections-page", "accords", "solutions-bancaires", "procedures",
                    "documents-reglementation", "rapports-reglementation", "rapports-incitation",
                    "pays", "types-accord", "fichier", "cache")) {
                return cmsBase;
            }
            return catalogBase;
        }
        if (p.startsWith("/api/admin")) {
            return cmsBase;
        }
        if (p.startsWith("/api/portail/")) {
            String rest = p.substring("/api/portail/".length());
            // stats need projet counts (catalog); hero content lives in CMS
            if (rest.startsWith("opportunites/stats")) {
                return catalogBase;
            }
            if (startsWithAny(rest, "pages", "hero", "opportunites", "bank-solutions", "reglement",
                    "rapports", "accords", "fiscalite", "file", "eservices", "infrastructures",
                    "hero-infrastructure", "hero-financement",
                    "referentiels/types-eservice", "referentiels/types-infra")) {
                return cmsBase;
            }
            return catalogBase;
        }
        return catalogBase;
    }

    /**
     * Build a legal URI for RestClient. Servlet paths are decoded (spaces, accents),
     * so concatenating into {@link URI#create(String)} throws URISyntaxException on file names.
     */
    static URI buildTargetUri(String base, String path, String query) {
        StringBuilder sb = new StringBuilder(base == null ? "" : base.replaceAll("/+$", ""));
        if (path != null && !path.isEmpty()) {
            String normalized = path.startsWith("/") ? path : "/" + path;
            for (String segment : normalized.split("/", -1)) {
                if (segment.isEmpty()) {
                    continue;
                }
                sb.append('/').append(encodePathSegment(segment));
            }
        }
        if (query != null && !query.isEmpty()) {
            sb.append('?').append(query);
        }
        return URI.create(sb.toString());
    }

    static String encodePathSegment(String segment) {
        try {
            String decoded = java.net.URLDecoder.decode(segment, StandardCharsets.UTF_8);
            return java.net.URLEncoder.encode(decoded, StandardCharsets.UTF_8)
                    .replace("+", "%20");
        } catch (IllegalArgumentException ex) {
            return java.net.URLEncoder.encode(segment, StandardCharsets.UTF_8)
                    .replace("+", "%20");
        }
    }

    /** Path used for routing, without gateway prefix or servlet context. */
    static String servletApiPath(HttpServletRequest request) {
        String path = request.getServletPath();
        if (path == null || path.isBlank()) {
            path = request.getRequestURI();
        }
        String context = request.getContextPath();
        if (context != null && !context.isEmpty() && path.startsWith(context)) {
            path = path.substring(context.length());
        }
        if (path.startsWith("/invest/api/")) {
            path = path.substring("/invest".length());
        }
        return path;
    }

    String resolveTargetPath(String path) {
        String p = path.toLowerCase(Locale.ROOT);
        if (p.equals("/api/admin/rag-documents") || p.equals("/api/admin/rag-documents/")) {
            return "/documents";
        }
        if (p.startsWith("/api/admin/rag-documents/")) {
            return "/documents/" + path.substring("/api/admin/rag-documents/".length());
        }
        return path;
    }

    private boolean startsWithAny(String value, String... prefixes) {
        for (String prefix : prefixes) {
            if (value.startsWith(prefix)) {
                return true;
            }
        }
        return false;
    }
}

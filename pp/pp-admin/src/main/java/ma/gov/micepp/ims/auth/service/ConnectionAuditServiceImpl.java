package ma.gov.micepp.ims.auth.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import ma.gov.micepp.ims.auth.dto.ClientContextDto;
import org.springframework.stereotype.Service;

import java.net.InetAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ConnectionAuditServiceImpl implements ConnectionAuditService {

    private static final Set<String> ALLOWED_CLIENT_KEYS = Set.of(
            "timezone", "languages", "screen_width", "screen_height", "color_depth",
            "hardware_concurrency", "device_memory", "platform", "referrer",
            "connection_effective_type", "viewport_width", "viewport_height"
    );

    private final ObjectMapper objectMapper;

    @Override
    public Map<String, Object> buildLoginAuditMeta(HttpServletRequest request, ClientContextDto clientContext) {
        String ip = getClientIp(request);
        String ua = trimToLength(request.getHeader("User-Agent"), 2000);
        String xffFull = trimToLength(request.getHeader("X-Forwarded-For"), 500);
        String acceptLang = trimToLength(request.getHeader("Accept-Language"), 500);
        String refererServer = trimToLength(request.getHeader("Referer"), 500);

        Map<String, String> hints = uaHint(ua == null ? "" : ua);
        Map<String, Object> meta = new HashMap<>();
        meta.put("ip_address", ip == null || ip.isBlank() ? "Inconnue" : ip);
        meta.put("user_agent", ua == null ? "" : ua);
        meta.put("navigateur_resume", hints.get("navigateur_resume"));
        meta.put("systeme_resume", hints.get("systeme_resume"));
        meta.put("accept_language", acceptLang == null ? "" : acceptLang);
        meta.put("referer_header", refererServer == null ? "" : refererServer);
        if (xffFull != null && !xffFull.isBlank()) {
            meta.put("x_forwarded_for", xffFull);
        }

        Map<String, Object> scrubbed = scrubClientContext(clientContext);
        if (scrubbed.get("referrer") instanceof String referrerClient) {
            meta.put("referrer_client", trimToLength(referrerClient, 500));
        }
        for (String key : ALLOWED_CLIENT_KEYS) {
            if ("referrer".equals(key)) {
                continue;
            }
            if (scrubbed.containsKey(key)) {
                meta.put(key, scrubbed.get(key));
            }
        }

        meta.put("adresse_mac_note",
                "L'adresse MAC de l'appareil n'est pas accessible depuis un navigateur web "
                        + "(isolation de sécurité des plateformes). Seule l'adresse IP publique vue par le serveur "
                        + "et le contexte navigateur ci-dessous sont enregistrés.");

        meta.putAll(geoFromIp(ip));
        return meta;
    }

    @Override
    public Map<String, Object> buildLightRequestMeta(HttpServletRequest request) {
        String ip = getClientIp(request);
        String ua = trimToLength(request.getHeader("User-Agent"), 500);
        Map<String, String> hints = uaHint(ua == null ? "" : ua);
        Map<String, Object> meta = new HashMap<>();
        meta.put("ip_address", ip == null || ip.isBlank() ? "Inconnue" : ip);
        meta.put("navigateur_resume", hints.get("navigateur_resume"));
        meta.put("systeme_resume", hints.get("systeme_resume"));
        meta.put("user_agent", ua == null ? "" : ua);
        return meta;
    }

    private Map<String, Object> scrubClientContext(ClientContextDto clientContext) {
        if (clientContext == null) {
            return Map.of();
        }
        Map<String, Object> raw = objectMapper.convertValue(clientContext, new TypeReference<>() {});
        Map<String, Object> cleaned = new HashMap<>();
        for (Map.Entry<String, Object> entry : raw.entrySet()) {
            if (!ALLOWED_CLIENT_KEYS.contains(entry.getKey()) || entry.getValue() == null) {
                continue;
            }
            Object value = entry.getValue();
            if (value instanceof String s) {
                cleaned.put(entry.getKey(), trimToLength(s.strip(), 2048));
            } else if (value instanceof Number) {
                cleaned.put(entry.getKey(), value);
            }
        }
        return cleaned;
    }

    private String getClientIp(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            return xff.split(",")[0].strip();
        }
        return request.getRemoteAddr() == null ? "" : request.getRemoteAddr().strip();
    }

    private boolean isPrivateOrLocalIp(String ip) {
        if (ip == null || ip.isBlank()) {
            return true;
        }
        try {
            InetAddress address = InetAddress.getByName(ip.split("%")[0]);
            return address.isAnyLocalAddress()
                    || address.isLoopbackAddress()
                    || address.isLinkLocalAddress()
                    || address.isSiteLocalAddress();
        } catch (Exception ex) {
            return true;
        }
    }

    private Map<String, String> uaHint(String ua) {
        if (ua == null || ua.isBlank()) {
            return Map.of(
                    "navigateur_resume", "Non communiqué",
                    "systeme_resume", "Non communiqué"
            );
        }
        String ual = ua.toLowerCase();
        String browser = "Navigateur inconnu";
        if (ual.contains("edg/") || ual.contains("edgios")) {
            browser = "Microsoft Edge";
        } else if (ual.contains("opr/") || ual.contains("opera")) {
            browser = "Opera";
        } else if (ual.contains("firefox/")) {
            browser = "Mozilla Firefox";
        } else if (ual.contains("safari/") && !ual.contains("chrome")) {
            browser = "Safari";
        } else if (ual.contains("chrome/") || ual.contains("crios/")) {
            browser = "Google Chrome";
        } else if (ual.contains("trident/") || ual.contains("msie")) {
            browser = "Internet Explorer / moteur legacy";
        }

        String osName = "Système inconnu";
        if (ual.contains("windows nt 10")) {
            osName = "Windows 10 ou 11";
        } else if (ual.contains("windows nt")) {
            osName = "Windows";
        } else if (ual.contains("mac os x") || ual.contains("macintosh")) {
            osName = "macOS";
        } else if (ual.contains("android")) {
            osName = "Android";
        } else if (ual.contains("iphone") || ual.contains("ipad")) {
            osName = "iOS (iPhone / iPad)";
        } else if (ual.contains("linux")) {
            osName = "Linux";
        }

        return Map.of("navigateur_resume", browser, "systeme_resume", osName);
    }

    private Map<String, Object> geoFromIp(String ip) {
        Map<String, Object> out = new HashMap<>();
        if (isPrivateOrLocalIp(ip)) {
            out.put("geo_note",
                    "Adresse réseau locale ou privée : la position géographique précise "
                            + "par adresse IP n'est pas disponible pour cette connexion.");
            return out;
        }
        String url = "http://ip-api.com/json/" + ip
                + "?fields=status,country,countryCode,regionName,city,zip,lat,lon,isp,org,query&lang=fr";
        try {
            HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofMillis(2500)).build();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofMillis(2500))
                    .GET()
                    .build();
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            Map<String, Object> data = objectMapper.readValue(response.body(), new TypeReference<>() {});
            if (!"success".equals(data.get("status"))) {
                out.put("geo_note", "Localisation approximative par IP non déterminée.");
                return out;
            }
            out.put("geo_country", data.get("country"));
            out.put("geo_country_code", data.get("countryCode"));
            out.put("geo_region", data.get("regionName"));
            out.put("geo_city", data.get("city"));
            out.put("geo_postal_code", data.get("zip"));
            out.put("geo_latitude", data.get("lat"));
            out.put("geo_longitude", data.get("lon"));
            out.put("geo_isp", data.get("isp"));
            out.put("geo_org", data.get("org"));
            out.put("geo_note",
                    "Position indicative dérivée de l'adresse IP (ville / région). "
                            + "Elle peut différer du lieu réel (VPN, opérateur mobile, etc.).");
        } catch (Exception ex) {
            out.put("geo_note", "Localisation approximative par IP momentanément indisponible.");
        }
        return out;
    }

    private String trimToLength(String value, int maxLength) {
        if (value == null) {
            return null;
        }
        if (value.length() <= maxLength) {
            return value;
        }
        return value.substring(0, maxLength) + "…";
    }
}

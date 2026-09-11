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
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class ConnectionAuditServiceImpl implements ConnectionAuditService {

    private static final Set<String> ALLOWED_CLIENT_KEYS = Set.of(
            "timezone", "languages", "screen_width", "screen_height", "color_depth",
            "hardware_concurrency", "device_memory", "platform", "referrer",
            "connection_effective_type", "viewport_width", "viewport_height"
    );

    private final ObjectMapper objectMapper;
    private final ConcurrentHashMap<String, Map<String, Object>> geoCache = new ConcurrentHashMap<>();

    @Override
    public Map<String, Object> buildLoginAuditMeta(HttpServletRequest request, ClientContextDto clientContext) {
        String ip;
        String ipSource;
        ResolvedIp resolved = resolveClientIp(request);
        ip = resolved.ip();
        ipSource = resolved.source();
        String ua = trimToLength(request.getHeader("User-Agent"), 2000);
        String xffFull = trimToLength(request.getHeader("X-Forwarded-For"), 500);
        String acceptLang = trimToLength(request.getHeader("Accept-Language"), 500);
        String refererServer = trimToLength(request.getHeader("Referer"), 500);

        Map<String, String> hints = uaHint(request, ua == null ? "" : ua);
        Map<String, Object> meta = new HashMap<>();
        meta.put("ip_address", ip == null || ip.isBlank() ? "Inconnue" : ip);
        meta.put("ip_source", ipSource);
        meta.put("user_agent", ua == null ? "" : ua);
        meta.put("navigateur_resume", hints.get("navigateur_resume"));
        meta.put("systeme_resume", hints.get("systeme_resume"));
        applyClientHints(request, meta);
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
        return buildLoginAuditMeta(request, null);
    }

    @Override
    public Map<String, Object> geoForIp(String ip) {
        return geoFromIp(ip);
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

    private record ResolvedIp(String ip, String source) {}

    private ResolvedIp resolveClientIp(HttpServletRequest request) {
        for (String header : new String[] {"CF-Connecting-IP", "X-Real-IP", "X-Forwarded-For", "Forwarded"}) {
            String raw = request.getHeader(header);
            if (raw == null || raw.isBlank()) {
                continue;
            }
            String first = raw.split(",")[0].strip();
            if (first.toLowerCase().startsWith("for=")) {
                first = first.substring(4).replace("\"", "").strip();
                if (first.startsWith("[") && first.contains("]")) {
                    first = first.substring(1, first.indexOf(']'));
                } else if (first.contains(":")) {
                    first = first.substring(0, first.lastIndexOf(':'));
                }
            }
            if (!first.isBlank()) {
                return new ResolvedIp(first, "En-tête HTTP " + header);
            }
        }
        String remote = request.getRemoteAddr() == null ? "" : request.getRemoteAddr().strip();
        return new ResolvedIp(remote, "Adresse TCP du client (remoteAddr)");
    }

    private String getClientIp(HttpServletRequest request) {
        return resolveClientIp(request).ip();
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

    private void applyClientHints(HttpServletRequest request, Map<String, Object> meta) {
        Map<String, String> ctx = clientCtxCookie(request);
        putHint(meta, "timezone", firstNonBlank(request.getHeader("X-Client-Timezone"), ctx.get("timezone")));
        putHint(meta, "languages", firstNonBlank(request.getHeader("X-Client-Languages"), ctx.get("languages")));
        putHint(meta, "platform", firstNonBlank(
                firstHeader(request, "X-Client-Platform", "Sec-CH-UA-Platform"), ctx.get("platform")));
        putHint(meta, "connection_effective_type",
                firstNonBlank(request.getHeader("X-Client-Connection"), ctx.get("connection")));
        putHint(meta, "client_ua_brands", firstNonBlank(
                firstHeader(request, "X-Client-UA-Brands", "Sec-CH-UA"), ctx.get("brands")));
        String screen = firstNonBlank(request.getHeader("X-Client-Screen"), ctx.get("screen"));
        if (hasText(screen) && screen.contains("x")) {
            String[] parts = screen.toLowerCase().split("x");
            if (parts.length == 2) {
                try {
                    meta.put("screen_width", Integer.parseInt(parts[0].trim()));
                    meta.put("screen_height", Integer.parseInt(parts[1].trim()));
                } catch (NumberFormatException ignored) {
                    putHint(meta, "screen", screen);
                }
            }
        }
        String viewport = firstNonBlank(request.getHeader("X-Client-Viewport"), ctx.get("viewport"));
        if (hasText(viewport) && viewport.contains("x")) {
            String[] parts = viewport.toLowerCase().split("x");
            if (parts.length == 2) {
                try {
                    meta.put("viewport_width", Integer.parseInt(parts[0].trim()));
                    meta.put("viewport_height", Integer.parseInt(parts[1].trim()));
                } catch (NumberFormatException ignored) {
                    putHint(meta, "viewport", viewport);
                }
            }
        }
    }

    private Map<String, String> uaHint(HttpServletRequest request, String ua) {
        Map<String, String> ctx = clientCtxCookie(request);
        String ual = ua == null ? "" : ua.toLowerCase();
        String explicit = firstNonBlank(request.getHeader("X-Client-Browser"), ctx.get("browser"));
        String brands = (firstHeader(request, "X-Client-UA-Brands", "Sec-CH-UA") + " "
                + nullToEmpty(ctx.get("brands")) + " " + nullToEmpty(explicit)).toLowerCase();
        String browser = "Navigateur inconnu";
        if (hasText(explicit)) {
            browser = normalizeBrowserName(explicit);
        } else if (containsAny(brands, "brave")) {
            browser = "Brave";
        } else if (containsAny(brands, "edg/", "microsoft edge", "\"microsoft edge\"")) {
            browser = "Microsoft Edge";
        } else if (containsAny(brands, "opera", "opr")) {
            browser = "Opera";
        } else if (containsAny(brands, "firefox")) {
            browser = "Mozilla Firefox";
        } else if (containsAny(brands, "safari") && !containsAny(brands, "chrome", "chromium")) {
            browser = "Safari";
        } else if (containsAny(brands, "google chrome", "chrome")) {
            browser = "Google Chrome";
        } else if (ual.contains("brave")) {
            browser = "Brave";
        } else if (ual.contains("edg/") || ual.contains("edgios")) {
            browser = "Microsoft Edge";
        } else if (ual.contains("opr/") || ual.contains("opera")) {
            browser = "Opera";
        } else if (ual.contains("firefox/") || ual.contains("fxios/")) {
            browser = "Mozilla Firefox";
        } else if (ual.contains("safari/") && !ual.contains("chrome")) {
            browser = "Safari";
        } else if (ual.contains("chrome/") || ual.contains("crios/") || ual.contains("chromium")) {
            browser = "Google Chrome";
        } else if (ual.contains("trident/") || ual.contains("msie")) {
            browser = "Internet Explorer / moteur legacy";
        }

        String osName = "Système inconnu";
        String platform = firstNonBlank(
                firstHeader(request, "X-Client-Platform", "Sec-CH-UA-Platform"), ctx.get("platform"));
        String plat = (platform + " " + ual).toLowerCase().replace("\"", "");
        if (plat.contains("windows")) {
            osName = ual.contains("windows nt 10") ? "Windows 10 ou 11" : "Windows";
        } else if (plat.contains("mac os") || plat.contains("macos") || plat.contains("macintosh")) {
            osName = "macOS";
        } else if (plat.contains("android")) {
            osName = "Android";
        } else if (plat.contains("iphone") || plat.contains("ipad") || plat.contains("ios")) {
            osName = "iOS (iPhone / iPad)";
        } else if (plat.contains("linux")) {
            osName = "Linux";
        }

        return Map.of("navigateur_resume", browser, "systeme_resume", osName);
    }

    private Map<String, String> clientCtxCookie(HttpServletRequest request) {
        String raw = cookieValue(request, "pp_ctx");
        if (!hasText(raw)) {
            return Map.of();
        }
        try {
            Map<String, Object> parsed = objectMapper.readValue(raw, new TypeReference<>() {});
            Map<String, String> out = new HashMap<>();
            parsed.forEach((k, v) -> {
                if (v != null) {
                    out.put(String.valueOf(k), String.valueOf(v));
                }
            });
            return out;
        } catch (Exception ex) {
            return Map.of();
        }
    }

    private static String cookieValue(HttpServletRequest request, String name) {
        jakarta.servlet.http.Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return "";
        }
        for (jakarta.servlet.http.Cookie cookie : cookies) {
            if (name.equals(cookie.getName()) && hasText(cookie.getValue())) {
                try {
                    return java.net.URLDecoder.decode(cookie.getValue(), java.nio.charset.StandardCharsets.UTF_8);
                } catch (Exception ex) {
                    return cookie.getValue();
                }
            }
        }
        return "";
    }

    private static String firstNonBlank(String... values) {
        if (values == null) {
            return "";
        }
        for (String v : values) {
            if (hasText(v)) {
                return v;
            }
        }
        return "";
    }

    private static String normalizeBrowserName(String raw) {
        String v = raw.strip();
        if (v.equalsIgnoreCase("brave")) {
            return "Brave";
        }
        if (v.toLowerCase().contains("edge")) {
            return "Microsoft Edge";
        }
        if (v.toLowerCase().contains("firefox")) {
            return "Mozilla Firefox";
        }
        if (v.equalsIgnoreCase("safari")) {
            return "Safari";
        }
        if (v.toLowerCase().contains("opera")) {
            return "Opera";
        }
        if (v.toLowerCase().contains("chrome")) {
            return "Google Chrome";
        }
        return v;
    }

    private static void putHint(Map<String, Object> meta, String key, String value) {
        if (hasText(value)) {
            meta.putIfAbsent(key, value.replace("\"", "").trim());
        }
    }

    private static String firstHeader(HttpServletRequest request, String... names) {
        for (String name : names) {
            String v = request.getHeader(name);
            if (hasText(v)) {
                return v;
            }
        }
        return "";
    }

    private static boolean hasText(String v) {
        return v != null && !v.isBlank();
    }

    private static String nullToEmpty(String v) {
        return v == null ? "" : v;
    }

    private static boolean containsAny(String haystack, String... needles) {
        if (haystack == null || haystack.isBlank()) {
            return false;
        }
        for (String n : needles) {
            if (haystack.contains(n)) {
                return true;
            }
        }
        return false;
    }

    private Map<String, Object> geoFromIp(String ip) {
        if (ip != null && geoCache.containsKey(ip)) {
            return new HashMap<>(geoCache.get(ip));
        }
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
        if (ip != null && !ip.isBlank()) {
            geoCache.put(ip, new HashMap<>(out));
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

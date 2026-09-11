package ma.gov.invest.pfe.keycloak;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

/**
 * Keycloak Admin REST client (client-credentials via invest-cms-s2s).
 */
@Component
public class KeycloakAdminClient {

    private final RestClient restClient = RestClient.create();
    private final KeycloakAdminProperties props;

    private String cachedToken;
    private Instant tokenExpiresAt = Instant.EPOCH;

    public KeycloakAdminClient(KeycloakAdminProperties props) {
        this.props = props;
    }

    public Optional<String> findUserIdByUsername(String username) {
        List<Map<String, Object>> users = getList(
            "/admin/realms/" + props.getRealm() + "/users?username=" + encode(username) + "&exact=true");
        if (users == null || users.isEmpty()) {
            return Optional.empty();
        }
        Object id = users.get(0).get("id");
        return id == null ? Optional.empty() : Optional.of(String.valueOf(id));
    }

    public String createUser(String username, String email, String fullName, boolean enabled) {
        Map<String, Object> body = new HashMap<>();
        body.put("username", username);
        body.put("email", email);
        body.put("enabled", enabled);
        body.put("emailVerified", true);
        body.put("firstName", firstName(fullName));
        body.put("lastName", lastName(fullName));
        body.put("requiredActions", List.of("UPDATE_PASSWORD"));

        try {
            restClient.post()
                .uri(props.getBaseUrl() + "/admin/realms/" + props.getRealm() + "/users")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token())
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .toBodilessEntity();
        } catch (RestClientResponseException e) {
            throw mapKcError("create user", e);
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                "Le service d'authentification est temporairement indisponible. Réessayez dans un instant.", e);
        }

        return findUserIdByUsername(username)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                "Le compte n'a pas pu être finalisé. Veuillez réessayer."));
    }

    public void updateUser(String userId, String email, String fullName, boolean enabled,
                           boolean forcePasswordChange) {
        Map<String, Object> existing = getMap("/admin/realms/" + props.getRealm() + "/users/" + userId);
        if (existing == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable");
        }
        // Slim representation only — echoing Keycloak "access"/credential metadata breaks PUT.
        Map<String, Object> body = new HashMap<>();
        body.put("id", userId);
        body.put("username", existing.get("username"));
        body.put("email", email);
        body.put("enabled", enabled);
        body.put("emailVerified", true);
        body.put("firstName", firstName(fullName));
        body.put("lastName", lastName(fullName));
        if (forcePasswordChange) {
            @SuppressWarnings("unchecked")
            List<String> actions = existing.get("requiredActions") instanceof List<?> list
                ? new ArrayList<>((List<String>) list) : new ArrayList<>();
            if (!actions.contains("UPDATE_PASSWORD")) {
                actions.add("UPDATE_PASSWORD");
            }
            body.put("requiredActions", actions);
        } else if (existing.get("requiredActions") instanceof List<?> list) {
            body.put("requiredActions", new ArrayList<>(list));
        }
        put("/admin/realms/" + props.getRealm() + "/users/" + userId, body);
    }

    public void setEnabled(String userId, boolean enabled) {
        Map<String, Object> existing = getMap("/admin/realms/" + props.getRealm() + "/users/" + userId);
        if (existing == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable");
        }
        Map<String, Object> body = new HashMap<>();
        body.put("id", userId);
        body.put("username", existing.get("username"));
        body.put("email", existing.get("email"));
        body.put("enabled", enabled);
        body.put("emailVerified", existing.getOrDefault("emailVerified", true));
        body.put("firstName", existing.get("firstName"));
        body.put("lastName", existing.get("lastName"));
        put("/admin/realms/" + props.getRealm() + "/users/" + userId, body);
    }

    public void setPassword(String userId, String password, boolean temporary) {
        Map<String, Object> body = Map.of(
            "type", "password",
            "value", password,
            "temporary", temporary
        );
        try {
            restClient.put()
                .uri(props.getBaseUrl() + "/admin/realms/" + props.getRealm()
                    + "/users/" + userId + "/reset-password")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token())
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .toBodilessEntity();
        } catch (RestClientResponseException e) {
            throw mapKcError("set password", e);
        }
        // temporary=true already registers UPDATE_PASSWORD — do not re-PUT the full user
        // (that secondary call was causing 5xx/503 after the password was already changed).
    }

    /** Ensure the user has realm role ADMIN (idempotent). */
    public void replaceRealmRoles(String userId, String roleName) {
        Map<String, Object> role = getMap(
            "/admin/realms/" + props.getRealm() + "/roles/" + encode(roleName));
        if (role == null || role.get("id") == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rôle administrateur introuvable");
        }

        List<Map<String, Object>> current = getList(
            "/admin/realms/" + props.getRealm() + "/users/" + userId + "/role-mappings/realm");
        boolean already = current != null && current.stream()
            .anyMatch(r -> roleName.equalsIgnoreCase(String.valueOf(r.get("name"))));
        if (already) {
            return;
        }
        try {
            restClient.post()
                .uri(props.getBaseUrl() + "/admin/realms/" + props.getRealm()
                    + "/users/" + userId + "/role-mappings/realm")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token())
                .contentType(MediaType.APPLICATION_JSON)
                .body(List.of(role))
                .retrieve()
                .toBodilessEntity();
        } catch (RestClientResponseException e) {
            throw mapKcError("assign role", e);
        }
    }

    public void deleteUser(String userId) {
        try {
            restClient.delete()
                .uri(props.getBaseUrl() + "/admin/realms/" + props.getRealm() + "/users/" + userId)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token())
                .retrieve()
                .toBodilessEntity();
        } catch (RestClientResponseException e) {
            if (e.getStatusCode().value() != 404) {
                throw mapKcError("delete user", e);
            }
        }
    }

    private synchronized String token() {
        if (cachedToken != null && Instant.now().isBefore(tokenExpiresAt.minusSeconds(20))) {
            return cachedToken;
        }
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("grant_type", "client_credentials");
        form.add("client_id", props.getClientId());
        form.add("client_secret", props.getClientSecret());

        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> tok = restClient.post()
                .uri(props.getBaseUrl() + "/realms/" + props.getRealm() + "/protocol/openid-connect/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(form)
                .retrieve()
                .body(Map.class);

            if (tok == null || tok.get("access_token") == null) {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Le service d'authentification est temporairement indisponible. Réessayez dans un instant.");
            }
            cachedToken = String.valueOf(tok.get("access_token"));
            int expiresIn = tok.get("expires_in") instanceof Number n ? n.intValue() : 60;
            tokenExpiresAt = Instant.now().plusSeconds(expiresIn);
            return cachedToken;
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            cachedToken = null;
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                "Le service d'authentification est temporairement indisponible. Réessayez dans un instant.", e);
        }
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> getList(String path) {
        try {
            return restClient.get()
                .uri(props.getBaseUrl() + path)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token())
                .retrieve()
                .body(List.class);
        } catch (RestClientResponseException e) {
            throw mapKcError("list " + path, e);
        }
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> getMap(String path) {
        try {
            return restClient.get()
                .uri(props.getBaseUrl() + path)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token())
                .retrieve()
                .body(Map.class);
        } catch (RestClientResponseException e) {
            if (e.getStatusCode().value() == 404) {
                return null;
            }
            throw mapKcError("get " + path, e);
        }
    }

    private void put(String path, Object body) {
        try {
            restClient.put()
                .uri(props.getBaseUrl() + path)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token())
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .toBodilessEntity();
        } catch (RestClientResponseException e) {
            throw mapKcError("update " + path, e);
        }
    }

    private static ResponseStatusException mapKcError(String op, RestClientResponseException e) {
        int code = e.getStatusCode().value();
        String body = e.getResponseBodyAsString();
        String lower = (body == null ? "" : body).toLowerCase();
        boolean passwordOp = op != null && op.toLowerCase().contains("password");

        ResponseStatusException fieldErr = mapFieldError(body);
        if (fieldErr != null) {
            return fieldErr;
        }

        if (code == 409 || lower.contains("exists") || lower.contains("conflict")) {
            return new ResponseStatusException(HttpStatus.CONFLICT,
                "Cet identifiant ou cet e-mail est déjà utilisé.", e);
        }

        if (passwordOp || lower.contains("password") || lower.contains("passwordpolicy")
                || lower.contains("invalidpassword")) {
            return new ma.gov.invest.pfe.config.FieldValidationException("password",
                passwordPolicyMessage(lower));
        }

        if (code == 400) {
            return new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Les informations saisies ne sont pas acceptées. Vérifiez les champs puis réessayez.", e);
        }
        if (code == 401 || code == 403) {
            return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                "Le service d'authentification refuse temporairement cette opération. Réessayez plus tard.", e);
        }
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
            "Une difficulté temporaire s'est produite. Veuillez réessayer dans un instant.", e);
    }

    /** Parse Keycloak { "field":"username", "errorMessage":"error-invalid-length", "params":[...] }. */
    private static ResponseStatusException mapFieldError(String body) {
        if (body == null || body.isBlank() || !body.contains("errorMessage")) {
            return null;
        }
        String lower = body.toLowerCase();
        String field = extractJsonString(body, "field");
        String err = extractJsonString(body, "errorMessage");
        if (err == null) {
            return null;
        }
        String errLower = err.toLowerCase();

        if ("username".equalsIgnoreCase(field) || lower.contains("\"field\":\"username\"")) {
            if (errLower.contains("length") || errLower.contains("invalid-length")) {
                return new ma.gov.invest.pfe.config.FieldValidationException("username",
                    "L'identifiant doit contenir entre 3 et 255 caractères.");
            }
            if (errLower.contains("exists") || errLower.contains("exist")) {
                return new ma.gov.invest.pfe.config.FieldValidationException("username",
                    "Cet identifiant est déjà utilisé.");
            }
            return new ma.gov.invest.pfe.config.FieldValidationException("username",
                "Identifiant non accepté. Utilisez au moins 3 caractères (lettres, chiffres).");
        }
        if ("email".equalsIgnoreCase(field) || lower.contains("\"field\":\"email\"")) {
            if (errLower.contains("exists") || errLower.contains("exist")) {
                return new ma.gov.invest.pfe.config.FieldValidationException("email",
                    "Cet e-mail est déjà utilisé.");
            }
            return new ma.gov.invest.pfe.config.FieldValidationException("email",
                "Adresse e-mail non acceptée. Vérifiez le format.");
        }
        if (errLower.contains("password")) {
            return new ma.gov.invest.pfe.config.FieldValidationException("password",
                passwordPolicyMessage(lower));
        }
        return null;
    }

    private static String extractJsonString(String json, String key) {
        String needle = "\"" + key + "\"";
        int i = json.indexOf(needle);
        if (i < 0) return null;
        int colon = json.indexOf(':', i + needle.length());
        if (colon < 0) return null;
        int start = json.indexOf('"', colon + 1);
        if (start < 0) return null;
        int end = json.indexOf('"', start + 1);
        if (end < 0) return null;
        return json.substring(start + 1, end);
    }

    private static String passwordPolicyMessage(String lowerBody) {
        if (lowerBody.contains("history") || lowerBody.contains("recently")) {
            return "Ce mot de passe a déjà été utilisé récemment. Choisissez-en un autre.";
        }
        if (lowerBody.contains("username") || lowerBody.contains("notusername")) {
            return "Le mot de passe ne doit pas contenir l'identifiant de connexion.";
        }
        if (lowerBody.contains("email") || lowerBody.contains("notemail")) {
            return "Le mot de passe ne doit pas reprendre l'adresse e-mail.";
        }
        if (lowerBody.contains("length") || lowerBody.contains("min")) {
            return "Le mot de passe doit contenir au moins 12 caractères.";
        }
        return "Mot de passe non accepté : au moins 12 caractères, avec une majuscule, "
            + "une minuscule, un chiffre et un caractère spécial.";
    }

    private static String firstName(String fullName) {
        if (fullName == null || fullName.isBlank()) return "";
        String[] parts = fullName.trim().split("\\s+", 2);
        return parts[0];
    }

    private static String lastName(String fullName) {
        if (fullName == null || fullName.isBlank()) return "";
        String[] parts = fullName.trim().split("\\s+", 2);
        return parts.length > 1 ? parts[1] : "-";
    }

    private static String encode(String s) {
        return java.net.URLEncoder.encode(s, java.nio.charset.StandardCharsets.UTF_8);
    }
}

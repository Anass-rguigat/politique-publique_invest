package ma.gov.micepp.ims.keycloak;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import ma.gov.micepp.ims.common.exception.ConflictException;
import ma.gov.micepp.ims.common.exception.ValidationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

/**
 * Keycloak Admin REST (client-credentials via pp-admin-s2s).
 * New users get UPDATE_PASSWORD so first login forces a password change.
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
            throw mapKcError(e);
        }

        return findUserIdByUsername(username)
                .orElseThrow(() -> new ValidationException("Le compte Keycloak n'a pas pu être finalisé."));
    }

    public void setPassword(String userId, String password, boolean temporary) {
        Map<String, Object> body = Map.of(
                "type", "password",
                "value", password,
                "temporary", temporary);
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
            throw mapKcError(e);
        }
    }

    public void setEnabled(String userId, boolean enabled) {
        updateProfile(userId, null, null, null, enabled);
    }

    public void updateProfile(
            String userId, String username, String email, String fullName, Boolean enabled) {
        Map<String, Object> existing = getMap("/admin/realms/" + props.getRealm() + "/users/" + userId);
        if (existing == null) {
            throw new ValidationException("Utilisateur Keycloak introuvable");
        }
        Map<String, Object> body = new HashMap<>();
        body.put("id", userId);
        body.put("username", username != null && !username.isBlank() ? username : existing.get("username"));
        body.put("email", email != null && !email.isBlank() ? email : existing.get("email"));
        body.put("enabled", enabled != null ? enabled : existing.getOrDefault("enabled", true));
        body.put("emailVerified", existing.getOrDefault("emailVerified", true));
        if (fullName != null) {
            body.put("firstName", firstName(fullName));
            body.put("lastName", lastName(fullName));
        } else {
            body.put("firstName", existing.get("firstName"));
            body.put("lastName", existing.get("lastName"));
        }
        put("/admin/realms/" + props.getRealm() + "/users/" + userId, body);
    }

    public void deleteUser(String userId) {
        try {
            restClient.delete()
                    .uri(props.getBaseUrl() + "/admin/realms/" + props.getRealm() + "/users/" + userId)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token())
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientResponseException e) {
            throw mapKcError(e);
        }
    }

    public void replaceRealmRoles(String userId, String roleName) {
        Map<String, Object> role = getMap(
                "/admin/realms/" + props.getRealm() + "/roles/" + encode(roleName));
        if (role == null || role.get("id") == null) {
            throw new ValidationException("Rôle Keycloak introuvable : " + roleName);
        }

        List<Map<String, Object>> current = getList(
                "/admin/realms/" + props.getRealm() + "/users/" + userId + "/role-mappings/realm");
        if (current != null && !current.isEmpty()) {
            try {
                restClient.method(org.springframework.http.HttpMethod.DELETE)
                        .uri(props.getBaseUrl() + "/admin/realms/" + props.getRealm()
                                + "/users/" + userId + "/role-mappings/realm")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(current)
                        .retrieve()
                        .toBodilessEntity();
            } catch (RestClientResponseException ignored) {
                /* best-effort clear */
            }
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
            throw mapKcError(e);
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
                throw new ValidationException("Authentification Keycloak indisponible.");
            }
            cachedToken = String.valueOf(tok.get("access_token"));
            int expiresIn = tok.get("expires_in") instanceof Number n ? n.intValue() : 60;
            tokenExpiresAt = Instant.now().plusSeconds(expiresIn);
            return cachedToken;
        } catch (RestClientResponseException e) {
            throw mapKcError(e);
        } catch (Exception e) {
            throw new ValidationException(
                    "Keycloak injoignable (" + props.getBaseUrl() + "). Vérifiez que le service tourne.");
        }
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> getList(String path) {
        return restClient.get()
                .uri(props.getBaseUrl() + path)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token())
                .retrieve()
                .body(List.class);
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
            throw mapKcError(e);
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
            throw mapKcError(e);
        }
    }

    private static RuntimeException mapKcError(RestClientResponseException e) {
        int code = e.getStatusCode().value();
        String body = e.getResponseBodyAsString();
        String lower = (body == null ? "" : body).toLowerCase();
        if (code == 409 || lower.contains("exists") || lower.contains("conflict")) {
            return new ConflictException("Cet identifiant ou cet e-mail est déjà utilisé.");
        }
        if (lower.contains("password")) {
            return new ValidationException(
                    "Mot de passe non accepté : au moins 12 caractères, majuscule, minuscule, chiffre et caractère spécial.");
        }
        return new ValidationException("Opération Keycloak refusée (" + code + ").");
    }

    private static String firstName(String fullName) {
        if (fullName == null || fullName.isBlank()) return "";
        return fullName.trim().split("\\s+", 2)[0];
    }

    private static String lastName(String fullName) {
        if (fullName == null || fullName.isBlank()) return "-";
        String[] parts = fullName.trim().split("\\s+", 2);
        return parts.length > 1 ? parts[1] : "-";
    }

    private static String encode(String s) {
        return java.net.URLEncoder.encode(s, java.nio.charset.StandardCharsets.UTF_8);
    }
}

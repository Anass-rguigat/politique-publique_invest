package ma.gov.invest.pfe.service.impl;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ma.gov.invest.pfe.config.FieldValidationException;
import ma.gov.invest.pfe.dto.UserDto;
import ma.gov.invest.pfe.entity.User;
import ma.gov.invest.pfe.entity.User.Role;
import ma.gov.invest.pfe.keycloak.KeycloakAdminClient;
import ma.gov.invest.pfe.repository.UserRepository;
import ma.gov.invest.pfe.service.UtilisateurService;

/**
 * CMS users are administrators only (Keycloak realm role ADMIN).
 * Role is not assignable from the UI.
 */
@Service
public class UtilisateurServiceImpl implements UtilisateurService {

    private static final Role CMS_ROLE = Role.ADMIN;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final KeycloakAdminClient keycloak;

    public UtilisateurServiceImpl(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            KeycloakAdminClient keycloak) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.keycloak = keycloak;
    }

    @Override
    public List<UserDto> list() {
        return userRepository.findAll().stream().map(UserDto::from).toList();
    }

    @Override
    public UserDto get(Long id) {
        return UserDto.from(find(id));
    }

    @Override
    @Transactional
    public UserDto create(UserRequest req) {
        if (req.username() == null || req.username().isBlank()) {
            throw new FieldValidationException("username", "L'identifiant est obligatoire.");
        }
        String username = req.username().trim();
        if (username.length() < 3 || username.length() > 80) {
            throw new FieldValidationException("username",
                "L'identifiant doit contenir entre 3 et 80 caractères.");
        }
        if (req.fullName() == null || req.fullName().isBlank()) {
            throw new FieldValidationException("fullName", "Le nom complet est obligatoire.");
        }
        if (req.email() == null || req.email().isBlank()) {
            throw new FieldValidationException("email", "L'e-mail est obligatoire.");
        }
        String email = req.email().trim();
        if (!email.contains("@") || email.length() < 5) {
            throw new FieldValidationException("email", "Adresse e-mail non valide.");
        }
        if (req.password() == null || req.password().isBlank()) {
            throw new FieldValidationException("password", "Le mot de passe est obligatoire.");
        }
        if (!isStrongPassword(req.password())) {
            throw new FieldValidationException("password",
                "Mot de passe non accepté : au moins 12 caractères, avec une majuscule, "
                    + "une minuscule, un chiffre et un caractère spécial.");
        }
        if (req.password().toLowerCase().contains(username.toLowerCase())) {
            throw new FieldValidationException("password",
                "Le mot de passe ne doit pas contenir l'identifiant de connexion.");
        }
        if (userRepository.existsByUsername(username)) {
            throw new FieldValidationException("username", "Cet identifiant est déjà utilisé.");
        }
        if (userRepository.existsByEmail(email)) {
            throw new FieldValidationException("email", "Cet e-mail est déjà utilisé.");
        }

        String fullName = req.fullName().trim();
        boolean active = req.active() == null || req.active();

        if (keycloak.findUserIdByUsername(username).isPresent()) {
            throw new FieldValidationException("username", "Cet identifiant est déjà utilisé.");
        }

        String kcId = keycloak.createUser(username, email, fullName, active);
        try {
            keycloak.setPassword(kcId, req.password(), true);
            keycloak.replaceRealmRoles(kcId, CMS_ROLE.name());
        } catch (RuntimeException e) {
            try {
                keycloak.deleteUser(kcId);
            } catch (Exception ignored) {
                // best-effort rollback
            }
            throw e;
        }

        User user = new User();
        user.setUsername(username);
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(UUID.randomUUID() + ":" + req.password()));
        user.setRole(CMS_ROLE);
        user.setActive(active);
        return UserDto.from(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserDto update(Long id, UserRequest req) {
        User user = find(id);
        String username = user.getUsername();

        if (req.fullName() != null) {
            user.setFullName(req.fullName().trim());
        }
        if (req.email() != null) {
            user.setEmail(req.email().trim());
        }
        if (req.active() != null) {
            user.setActive(req.active());
        }
        // Always administrator — role is not selectable
        user.setRole(CMS_ROLE);

        boolean passwordChanged = req.password() != null && !req.password().isBlank();
        if (passwordChanged) {
            if (!isStrongPassword(req.password())) {
                throw new FieldValidationException("password",
                    "Mot de passe non accepté : au moins 12 caractères, avec une majuscule, "
                        + "une minuscule, un chiffre et un caractère spécial.");
            }
            if (req.password().toLowerCase().contains(username.toLowerCase())) {
                throw new FieldValidationException("password",
                    "Le mot de passe ne doit pas contenir l'identifiant de connexion.");
            }
            user.setPasswordHash(passwordEncoder.encode(UUID.randomUUID() + ":" + req.password()));
            user.setTokenVersion(user.getTokenVersion() + 1);
        }

        String kcId = keycloak.findUserIdByUsername(username).orElseGet(() ->
            keycloak.createUser(username, user.getEmail(), user.getFullName(), user.isActive()));

        // Profile first; password last. temporary reset already forces change-on-login.
        keycloak.updateUser(kcId, user.getEmail(), user.getFullName(), user.isActive(), false);
        keycloak.replaceRealmRoles(kcId, CMS_ROLE.name());
        if (passwordChanged) {
            keycloak.setPassword(kcId, req.password(), true);
        }

        return UserDto.from(userRepository.save(user));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        User user = find(id);
        keycloak.findUserIdByUsername(user.getUsername()).ifPresent(kcId -> {
            try {
                keycloak.deleteUser(kcId);
            } catch (Exception e) {
                keycloak.setEnabled(kcId, false);
            }
        });
        userRepository.delete(user);
    }

    private User find(Long id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private static boolean isStrongPassword(String password) {
        if (password == null || password.length() < 12) return false;
        boolean upper = false, lower = false, digit = false, special = false;
        for (int i = 0; i < password.length(); i++) {
            char c = password.charAt(i);
            if (Character.isUpperCase(c)) upper = true;
            else if (Character.isLowerCase(c)) lower = true;
            else if (Character.isDigit(c)) digit = true;
            else special = true;
        }
        return upper && lower && digit && special;
    }
}

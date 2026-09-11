package ma.gov.micepp.ims.user.service.impl;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.audit.service.AuditService;
import ma.gov.micepp.ims.common.exception.ConflictException;
import ma.gov.micepp.ims.common.exception.NotFoundException;
import ma.gov.micepp.ims.common.exception.ValidationException;
import ma.gov.micepp.ims.common.security.SecurityUtils;
import ma.gov.micepp.ims.department.repository.DepartmentRepository;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.domain.entity.Role;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.keycloak.KeycloakAdminClient;
import ma.gov.micepp.ims.role.repository.RoleRepository;
import ma.gov.micepp.ims.user.dto.UserCreateRequest;
import ma.gov.micepp.ims.user.dto.UserIdResponse;
import ma.gov.micepp.ims.user.dto.UserPasswordRequest;
import ma.gov.micepp.ims.user.dto.UserResponse;
import ma.gov.micepp.ims.user.dto.UserStatusRequest;
import ma.gov.micepp.ims.user.dto.UserUpdateRequest;
import ma.gov.micepp.ims.user.mapper.UserMapper;
import ma.gov.micepp.ims.user.repository.UserRepository;
import ma.gov.micepp.ims.user.service.UserService;
import ma.gov.micepp.ims.user.support.IamReplicaSync;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final DepartmentRepository departmentRepository;
    private final UserMapper userMapper;
    private final SecurityUtils securityUtils;
    private final AuditService auditService;
    private final PasswordEncoder passwordEncoder;
    private final KeycloakAdminClient keycloak;
    private final IamReplicaSync iamReplicaSync;

    public UserServiceImpl(
            UserRepository userRepository,
            RoleRepository roleRepository,
            DepartmentRepository departmentRepository,
            UserMapper userMapper,
            SecurityUtils securityUtils,
            AuditService auditService,
            PasswordEncoder passwordEncoder,
            KeycloakAdminClient keycloak,
            IamReplicaSync iamReplicaSync) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.departmentRepository = departmentRepository;
        this.userMapper = userMapper;
        this.securityUtils = securityUtils;
        this.auditService = auditService;
        this.passwordEncoder = passwordEncoder;
        this.keycloak = keycloak;
        this.iamReplicaSync = iamReplicaSync;
    }

    @Override
    @Transactional
    public UserIdResponse createUser(UserCreateRequest request) {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);

        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new ConflictException("Identifiant déjà utilisé.");
        }
        if (userRepository.existsByEmailAndIdNot(request.getEmail(), -1)) {
            throw new ConflictException("E-mail déjà utilisé.");
        }

        Role role = roleRepository
                .findById(request.getRoleId())
                .orElseThrow(() -> new ValidationException("Rôle introuvable."));
        Department department = requireAssignableDepartment(request.getDepartmentId());

        String kcId = keycloak.createUser(
                request.getUsername(),
                request.getEmail(),
                request.getFullName(),
                true);
        try {
            keycloak.setPassword(kcId, request.getPassword(), true);
            keycloak.replaceRealmRoles(kcId, role.getName());
        } catch (RuntimeException e) {
            try {
                keycloak.deleteUser(kcId);
            } catch (Exception ignored) {
                /* best-effort */
            }
            throw e;
        }

        User user = new User();
        user.setUsername(request.getUsername().strip());
        user.setFullName(blankToNull(request.getFullName()));
        user.setEmail(request.getEmail().strip());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setActive(true);
        user.setRoleId(role.getId());
        user.setDepartmentId(department.getId());
        user = userRepository.save(user);
        userRepository.flush();
        iamReplicaSync.upsertUser(user);

        auditService.writeAuditLog(
                actor.getId(),
                "create",
                "user",
                String.valueOf(user.getId()),
                Map.of(
                        "target_username", user.getUsername(),
                        "target_full_name", user.getFullName() != null ? user.getFullName() : user.getUsername(),
                        "target_email", user.getEmail() != null ? user.getEmail() : "",
                        "target_role", role.getName(),
                        "target_department", department.getName(),
                        "role_id", role.getId(),
                        "department_id", department.getId(),
                        "keycloak", true));

        return UserIdResponse.builder().id(user.getId()).build();
    }

    @Override
    @Transactional
    public UserIdResponse updateStatus(Integer userId, UserStatusRequest request) {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);
        User user = userRepository.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
        if (actor.getId().equals(user.getId()) && !Boolean.TRUE.equals(request.getIsActive())) {
            throw new ValidationException("Vous ne pouvez pas désactiver votre propre compte.");
        }
        boolean active = Boolean.TRUE.equals(request.getIsActive());
        user.setActive(active);
        keycloak.findUserIdByUsername(user.getUsername()).ifPresent(kcId -> keycloak.setEnabled(kcId, active));
        userRepository.flush();
        iamReplicaSync.upsertUser(user);
        auditService.writeAuditLog(
                actor.getId(),
                "update",
                "user",
                String.valueOf(user.getId()),
                Map.of(
                        "is_active",
                        user.getActive(),
                        "target_username",
                        user.getUsername(),
                        "target_full_name",
                        user.getFullName() != null ? user.getFullName() : user.getUsername(),
                        "target_email",
                        user.getEmail() != null ? user.getEmail() : ""));
        return UserIdResponse.builder().id(user.getId()).isActive(user.getActive()).build();
    }

    @Override
    @Transactional
    public UserIdResponse updateUser(Integer userId, UserUpdateRequest request) {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);
        User user = userRepository.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));

        boolean touchesProfile = request.getUsername() != null
                || request.getEmail() != null
                || request.getFullName() != null;
        boolean touchesAssign = request.getRoleId() != null || request.getDepartmentId() != null;
        if (!touchesProfile && !touchesAssign) {
            throw new ValidationException("Aucun champ à mettre à jour.");
        }

        Map<String, Object> payload = new HashMap<>();
        String previousUsername = user.getUsername();
        Role assignedRole = null;

        if (request.getUsername() != null) {
            String username = request.getUsername().strip();
            if (userRepository.existsByUsernameAndIdNot(username, user.getId())) {
                throw new ConflictException("Identifiant déjà utilisé.");
            }
            user.setUsername(username);
            payload.put("username", username);
        }
        if (request.getEmail() != null) {
            String email = request.getEmail().strip();
            if (userRepository.existsByEmailAndIdNot(email, user.getId())) {
                throw new ConflictException("E-mail déjà utilisé.");
            }
            user.setEmail(email);
            payload.put("email", email);
        }
        if (request.getFullName() != null) {
            user.setFullName(blankToNull(request.getFullName()));
            payload.put("full_name", user.getFullName());
        }
        if (request.getRoleId() != null) {
            assignedRole = roleRepository
                    .findById(request.getRoleId())
                    .orElseThrow(() -> new ValidationException("Rôle introuvable."));
            user.setRoleId(assignedRole.getId());
            payload.put("role_id", assignedRole.getId());
        }
        if (request.getDepartmentId() != null) {
            Department department = requireAssignableDepartment(request.getDepartmentId());
            user.setDepartmentId(department.getId());
            payload.put("department_id", department.getId());
        }

        final Role roleForKeycloak = assignedRole;
        keycloak
                .findUserIdByUsername(previousUsername)
                .or(() -> keycloak.findUserIdByUsername(user.getUsername()))
                .ifPresent(kcId -> {
                    keycloak.updateProfile(
                            kcId,
                            user.getUsername(),
                            user.getEmail(),
                            user.getFullName(),
                            Boolean.TRUE.equals(user.getActive()));
                    if (roleForKeycloak != null) {
                        keycloak.replaceRealmRoles(kcId, roleForKeycloak.getName());
                    }
                });

        userRepository.flush();
        iamReplicaSync.upsertUser(user);
        payload.put("target_username", user.getUsername());
        payload.put("target_full_name", user.getFullName() != null ? user.getFullName() : user.getUsername());
        payload.put("target_email", user.getEmail());
        auditService.writeAuditLog(actor.getId(), "update", "user", String.valueOf(user.getId()), payload);
        return UserIdResponse.builder().id(user.getId()).build();
    }

    @Override
    @Transactional
    public UserIdResponse resetPassword(Integer userId, UserPasswordRequest request) {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);
        User user = userRepository.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));

        String kcId = keycloak
                .findUserIdByUsername(user.getUsername())
                .orElseThrow(() -> new ValidationException("Compte Keycloak introuvable pour cet utilisateur."));
        boolean temporary = request.getTemporary() == null || Boolean.TRUE.equals(request.getTemporary());
        keycloak.setPassword(kcId, request.getPassword(), temporary);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        userRepository.flush();
        iamReplicaSync.upsertUser(user);

        auditService.writeAuditLog(
                actor.getId(),
                "password_change",
                "user",
                String.valueOf(user.getId()),
                Map.of(
                        "password_reset",
                        true,
                        "temporary",
                        temporary,
                        "target_username",
                        user.getUsername(),
                        "target_full_name",
                        user.getFullName() != null ? user.getFullName() : user.getUsername(),
                        "target_email",
                        user.getEmail() != null ? user.getEmail() : ""));
        return UserIdResponse.builder().id(user.getId()).isActive(user.getActive()).build();
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getUser(Integer userId) {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);
        User user = userRepository.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
        return userMapper.toResponse(user);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> listUsers() {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);
        return userRepository.findAll().stream().map(userMapper::toListItem).toList();
    }

    private Department requireAssignableDepartment(Integer departmentId) {
        Department department = departmentRepository
                .findById(departmentId)
                .orElseThrow(() -> new ValidationException("Département introuvable."));
        if (Boolean.TRUE.equals(department.getArchived())) {
            throw new ValidationException("Impossible d'affecter un département archivé.");
        }
        return department;
    }

    private static String blankToNull(String value) {
        if (value == null) {
            return null;
        }
        String stripped = value.strip();
        return stripped.isEmpty() ? null : stripped;
    }
}

package ma.gov.micepp.ims.user.service.impl;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.audit.service.AuditService;
import ma.gov.micepp.ims.common.exception.ConflictException;
import ma.gov.micepp.ims.common.exception.NotFoundException;
import ma.gov.micepp.ims.common.exception.ValidationException;
import ma.gov.micepp.ims.common.security.SecurityUtils;
import ma.gov.micepp.ims.domain.entity.Role;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.user.dto.UserCreateRequest;
import ma.gov.micepp.ims.user.dto.UserIdResponse;
import ma.gov.micepp.ims.user.dto.UserResponse;
import ma.gov.micepp.ims.user.dto.UserStatusRequest;
import ma.gov.micepp.ims.user.dto.UserUpdateRequest;
import ma.gov.micepp.ims.user.mapper.UserMapper;
import ma.gov.micepp.ims.user.repository.UserRepository;
import ma.gov.micepp.ims.user.service.UserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final SecurityUtils securityUtils;
    private final AuditService auditService;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(
            UserRepository userRepository,
            UserMapper userMapper,
            SecurityUtils securityUtils,
            AuditService auditService,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.securityUtils = securityUtils;
        this.auditService = auditService;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public UserIdResponse createUser(UserCreateRequest request) {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);

        User user = new User();
        user.setUsername(request.getUsername());
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setActive(true);
        Role role = new Role();
        role.setId(request.getRoleId());
        user.setRole(role);
        Department department = new Department();
        department.setId(request.getDepartmentId());
        user.setDepartment(department);
        user = userRepository.save(user);

        auditService.writeAuditLog(
                actor.getId(),
                "create",
                "user",
                String.valueOf(user.getId()),
                Map.of("username", user.getUsername(), "email", user.getEmail()));

        return UserIdResponse.builder().id(user.getId()).build();
    }

    @Override
    @Transactional
    public UserIdResponse updateStatus(Integer userId, UserStatusRequest request) {
        User actor = securityUtils.currentUser();
        securityUtils.assertActiveActor(actor);
        User user = userRepository.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
        user.setActive(Boolean.TRUE.equals(request.getIsActive()));
        auditService.writeAuditLog(
                actor.getId(),
                "update",
                "user",
                String.valueOf(user.getId()),
                Map.of("is_active", user.getActive()));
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
            throw new ValidationException("No valid fields to update");
        }

        Map<String, Object> payload = new HashMap<>();

        if (request.getUsername() != null) {
            String username = request.getUsername().strip();
            if (userRepository.existsByUsernameAndIdNot(username, user.getId())) {
                throw new ConflictException("Identifiant déjà utilisé.");
            }
            user.setUsername(username);
            payload.put("username", username);
        }
        if (request.getEmail() != null) {
            if (userRepository.existsByEmailAndIdNot(request.getEmail(), user.getId())) {
                throw new ConflictException("E-mail déjà utilisé.");
            }
            user.setEmail(request.getEmail());
            payload.put("email", request.getEmail());
        }
        if (request.getRoleId() != null) {
            Role role = new Role();
            role.setId(request.getRoleId());
            user.setRole(role);
            payload.put("role_id", request.getRoleId());
        }
        if (request.getDepartmentId() != null) {
            Department department = new Department();
            department.setId(request.getDepartmentId());
            user.setDepartment(department);
            payload.put("department_id", request.getDepartmentId());
        }
        if (request.getFullName() != null) {
            String fullName = request.getFullName().strip();
            user.setFullName(fullName.isEmpty() ? null : fullName);
            payload.put("full_name", user.getFullName());
        }

        auditService.writeAuditLog(actor.getId(), "update", "user", String.valueOf(user.getId()), payload);
        return UserIdResponse.builder().id(user.getId()).build();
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
}

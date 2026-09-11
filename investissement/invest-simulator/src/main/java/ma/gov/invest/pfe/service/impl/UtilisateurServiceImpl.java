package ma.gov.invest.pfe.service.impl;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ma.gov.invest.pfe.dto.UserDto;
import ma.gov.invest.pfe.entity.User;
import ma.gov.invest.pfe.entity.User.Role;
import ma.gov.invest.pfe.repository.UserRepository;
import ma.gov.invest.pfe.service.UtilisateurService;

@Service
public class UtilisateurServiceImpl implements UtilisateurService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UtilisateurServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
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
        if (userRepository.existsByUsername(req.username())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists");
        }
        if (userRepository.existsByEmail(req.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
        }
        User user = new User();
        user.setUsername(req.username().trim());
        user.setFullName(req.fullName().trim());
        user.setEmail(req.email().trim());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(Role.ADMIN);
        user.setActive(req.active() == null || req.active());
        return UserDto.from(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserDto update(Long id, UserRequest req) {
        User user = find(id);
        if (req.fullName() != null) user.setFullName(req.fullName().trim());
        if (req.email() != null) user.setEmail(req.email().trim());
        user.setRole(Role.ADMIN);
        if (req.active() != null) user.setActive(req.active());
        if (req.password() != null && !req.password().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(req.password()));
            user.setTokenVersion(user.getTokenVersion() + 1);
        }
        return UserDto.from(userRepository.save(user));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        userRepository.delete(find(id));
    }

    private User find(Long id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}

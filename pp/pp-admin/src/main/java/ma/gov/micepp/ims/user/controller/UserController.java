package ma.gov.micepp.ims.user.controller;

import jakarta.validation.Valid;
import java.util.List;
import ma.gov.micepp.ims.user.dto.UserCreateRequest;
import ma.gov.micepp.ims.user.dto.UserIdResponse;
import ma.gov.micepp.ims.user.dto.UserPasswordRequest;
import ma.gov.micepp.ims.user.dto.UserResponse;
import ma.gov.micepp.ims.user.dto.UserStatusRequest;
import ma.gov.micepp.ims.user.dto.UserUpdateRequest;
import ma.gov.micepp.ims.user.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasAuthority('ADMIN')")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserIdResponse createUser(@Valid @RequestBody UserCreateRequest request) {
        return userService.createUser(request);
    }

    @PatchMapping("/{userId}/status")
    public UserIdResponse setUserStatus(@PathVariable Integer userId, @Valid @RequestBody UserStatusRequest request) {
        return userService.updateStatus(userId, request);
    }

    @PatchMapping("/{userId}/password")
    public UserIdResponse resetPassword(
            @PathVariable Integer userId, @Valid @RequestBody UserPasswordRequest request) {
        return userService.resetPassword(userId, request);
    }

    @PatchMapping("/{userId}")
    public UserIdResponse updateUser(@PathVariable Integer userId, @Valid @RequestBody UserUpdateRequest request) {
        return userService.updateUser(userId, request);
    }

    @GetMapping("/{userId}")
    public UserResponse getUser(@PathVariable Integer userId) {
        return userService.getUser(userId);
    }

    @GetMapping
    public List<UserResponse> listUsers() {
        return userService.listUsers();
    }
}

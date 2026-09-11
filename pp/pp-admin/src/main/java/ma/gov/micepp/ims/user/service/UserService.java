package ma.gov.micepp.ims.user.service;

import java.util.List;
import ma.gov.micepp.ims.user.dto.UserCreateRequest;
import ma.gov.micepp.ims.user.dto.UserIdResponse;
import ma.gov.micepp.ims.user.dto.UserPasswordRequest;
import ma.gov.micepp.ims.user.dto.UserResponse;
import ma.gov.micepp.ims.user.dto.UserStatusRequest;
import ma.gov.micepp.ims.user.dto.UserUpdateRequest;

public interface UserService {

    UserIdResponse createUser(UserCreateRequest request);

    UserIdResponse updateStatus(Integer userId, UserStatusRequest request);

    UserIdResponse updateUser(Integer userId, UserUpdateRequest request);

    UserIdResponse resetPassword(Integer userId, UserPasswordRequest request);

    UserResponse getUser(Integer userId);

    List<UserResponse> listUsers();
}

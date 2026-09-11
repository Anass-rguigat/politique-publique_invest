package ma.gov.invest.pfe.service;

import java.util.List;

import ma.gov.invest.pfe.dto.UserDto;
import ma.gov.invest.pfe.entity.User.Role;

public interface UtilisateurService {

    List<UserDto> list();

    UserDto get(Long id);

    UserDto create(UserRequest request);

    UserDto update(Long id, UserRequest request);

    void delete(Long id);

    record UserRequest(String username, String fullName, String email, String password, Role role, Boolean active) {}
}

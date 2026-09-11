package ma.gov.invest.pfe.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;
import ma.gov.invest.pfe.dto.UserDto;
import ma.gov.invest.pfe.service.UtilisateurService;
import ma.gov.invest.pfe.service.UtilisateurService.UserRequest;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {

    private final UtilisateurService utilisateurService;

    @GetMapping
    public List<UserDto> list() {
        return utilisateurService.list();
    }

    @GetMapping("/{id}")
    public UserDto get(@PathVariable Long id) {
        return utilisateurService.get(id);
    }

    @PostMapping
    public UserDto create(@RequestBody UserRequest request) {
        return utilisateurService.create(request);
    }

    @PatchMapping("/{id}")
    public UserDto update(@PathVariable Long id, @RequestBody UserRequest request) {
        return utilisateurService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        utilisateurService.delete(id);
    }
}

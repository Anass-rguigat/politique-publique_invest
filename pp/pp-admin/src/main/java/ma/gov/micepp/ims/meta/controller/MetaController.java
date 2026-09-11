package ma.gov.micepp.ims.meta.controller;

import java.util.List;
import ma.gov.micepp.ims.auth.dto.UserDto;
import ma.gov.micepp.ims.meta.dto.MetaDepartmentResponse;
import ma.gov.micepp.ims.meta.service.MetaService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/meta")
@PreAuthorize("isAuthenticated()")
public class MetaController {

    private final MetaService metaService;

    public MetaController(MetaService metaService) {
        this.metaService = metaService;
    }

    @GetMapping("/departments")
    public List<MetaDepartmentResponse> listDepartments() {
        return metaService.listDepartments();
    }

    /** Local IMS profile (role + department) for the authenticated Keycloak user. */
    @GetMapping("/me")
    public UserDto currentUserProfile() {
        return metaService.currentUserProfile();
    }
}

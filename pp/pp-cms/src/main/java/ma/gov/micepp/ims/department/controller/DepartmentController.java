package ma.gov.micepp.ims.department.controller;

import jakarta.validation.Valid;
import java.util.List;
import ma.gov.micepp.ims.department.dto.DepartmentCreateRequest;
import ma.gov.micepp.ims.department.dto.DepartmentResponse;
import ma.gov.micepp.ims.department.dto.DepartmentUpdateRequest;
import ma.gov.micepp.ims.department.service.DepartmentService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/departments")
@PreAuthorize("hasAuthority('ADMIN')")
public class DepartmentController {

    private final DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService) {
        this.departmentService = departmentService;
    }

    @GetMapping
    public List<DepartmentResponse> listDepartments(
            @RequestParam(name = "only_archived", required = false, defaultValue = "0") String onlyArchived,
            @RequestParam(name = "include_archived", required = false, defaultValue = "0") String includeArchived) {
        return departmentService.listDepartments("1".equals(onlyArchived), "1".equals(includeArchived));
    }

    @GetMapping("/{departmentId}")
    public DepartmentResponse getDepartment(@PathVariable Integer departmentId) {
        return departmentService.getDepartment(departmentId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DepartmentResponse createDepartment(@Valid @RequestBody DepartmentCreateRequest request) {
        return departmentService.createDepartment(request);
    }

    @PatchMapping("/{departmentId}")
    public DepartmentResponse updateDepartment(
            @PathVariable Integer departmentId, @Valid @RequestBody DepartmentUpdateRequest request) {
        return departmentService.updateDepartment(departmentId, request);
    }
}

package ma.gov.micepp.ims.department.service;

import java.util.List;
import ma.gov.micepp.ims.department.dto.DepartmentCreateRequest;
import ma.gov.micepp.ims.department.dto.DepartmentResponse;
import ma.gov.micepp.ims.department.dto.DepartmentUpdateRequest;

public interface DepartmentService {

    List<DepartmentResponse> listDepartments(boolean onlyArchived, boolean includeArchived);

    DepartmentResponse getDepartment(Integer departmentId);

    DepartmentResponse createDepartment(DepartmentCreateRequest request);

    DepartmentResponse updateDepartment(Integer departmentId, DepartmentUpdateRequest request);
}

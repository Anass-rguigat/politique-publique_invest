package ma.gov.micepp.ims.meta.service;

import java.util.List;
import ma.gov.micepp.ims.auth.dto.UserDto;
import ma.gov.micepp.ims.meta.dto.MetaDepartmentResponse;

public interface MetaService {

    List<MetaDepartmentResponse> listDepartments();

    UserDto currentUserProfile();
}

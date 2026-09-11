package ma.gov.micepp.ims.meta.service;

import java.util.List;
import ma.gov.micepp.ims.meta.dto.MetaDepartmentResponse;

public interface MetaService {

    List<MetaDepartmentResponse> listDepartments();
}

package ma.gov.micepp.ims.meta.mapper;

import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.meta.dto.MetaDepartmentResponse;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface MetaDepartmentMapper {

    MetaDepartmentResponse toResponse(Department department);
}

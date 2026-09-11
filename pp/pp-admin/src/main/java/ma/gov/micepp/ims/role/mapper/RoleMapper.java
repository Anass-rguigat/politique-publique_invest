package ma.gov.micepp.ims.role.mapper;

import ma.gov.micepp.ims.domain.entity.Role;
import ma.gov.micepp.ims.role.dto.RoleResponse;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface RoleMapper {

    RoleResponse toResponse(Role role);
}

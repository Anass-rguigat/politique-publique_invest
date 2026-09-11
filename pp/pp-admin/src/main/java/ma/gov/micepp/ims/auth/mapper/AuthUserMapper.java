package ma.gov.micepp.ims.auth.mapper;

import ma.gov.micepp.ims.auth.dto.UserDto;
import ma.gov.micepp.ims.domain.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring", implementationName = "AuthUserMapperImpl")
public interface AuthUserMapper {

    @Mapping(target = "role", source = "role.name")
    @Mapping(target = "departmentId", source = "departmentId")
    @Mapping(target = "departmentName", source = "department.name")
    @Mapping(target = "departmentAbbr", source = "department.abbr")
    UserDto toDto(User user);
}

package ma.gov.micepp.ims.user.mapper;

import ma.gov.micepp.ims.common.util.DateTimeUtil;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.user.dto.UserResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

@Mapper(componentModel = "spring", implementationName = "UserAdminMapperImpl")
public interface UserMapper {

    @Mapping(target = "role", source = "role.name")
    @Mapping(target = "roleId", source = "roleId")
    @Mapping(target = "departmentName", source = "department.name")
    @Mapping(target = "departmentAbbr", source = "department.abbr")
    @Mapping(target = "isActive", source = "active")
    @Mapping(target = "createdAt", source = "createdAt", qualifiedByName = "instantToIso")
    @Mapping(target = "updatedAt", source = "updatedAt", qualifiedByName = "instantToIso")
    UserResponse toResponse(User user);

    @Mapping(target = "role", source = "role.name")
    @Mapping(target = "roleId", source = "roleId")
    @Mapping(target = "departmentName", source = "department.name")
    @Mapping(target = "departmentAbbr", source = "department.abbr")
    @Mapping(target = "isActive", source = "active")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    UserResponse toListItem(User user);

    @Named("instantToIso")
    default String instantToIso(java.time.Instant instant) {
        return DateTimeUtil.toIso(instant);
    }
}

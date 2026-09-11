package ma.gov.micepp.ims.department.mapper;

import ma.gov.micepp.ims.common.util.DateTimeUtil;
import ma.gov.micepp.ims.common.util.MinistryAbbrUtil;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.department.dto.DepartmentResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

@Mapper(componentModel = "spring")
public interface DepartmentMapper {

    @Mapping(target = "isArchived", source = "archived")
    @Mapping(target = "abbr", source = "department", qualifiedByName = "resolveAbbr")
    @Mapping(target = "archivedAt", source = "archivedAt", qualifiedByName = "instantToIso")
    @Mapping(target = "createdAt", source = "createdAt", qualifiedByName = "instantToIso")
    DepartmentResponse toResponse(Department department);

    @Named("resolveAbbr")
    default String resolveAbbr(Department department) {
        if (department.getAbbr() != null && !department.getAbbr().isBlank()) {
            return department.getAbbr();
        }
        return MinistryAbbrUtil.ministryAbbr(department.getName());
    }

    @Named("instantToIso")
    default String instantToIso(java.time.Instant instant) {
        return DateTimeUtil.toIso(instant);
    }
}

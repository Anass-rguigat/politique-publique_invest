package ma.gov.micepp.ims.audit.mapper;

import ma.gov.micepp.ims.audit.dto.AuditLogDepartmentSnapshot;
import ma.gov.micepp.ims.audit.dto.AuditLogResponse;
import ma.gov.micepp.ims.audit.dto.AuditLogRoleSnapshot;
import ma.gov.micepp.ims.audit.dto.AuditLogUserSnapshot;
import ma.gov.micepp.ims.common.util.DateTimeUtil;
import ma.gov.micepp.ims.domain.entity.AuditLog;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.domain.entity.Role;
import ma.gov.micepp.ims.domain.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

@Mapper(componentModel = "spring")
public interface AuditLogMapper {

    @Mapping(target = "user", source = "user", qualifiedByName = "userSnapshot")
    @Mapping(target = "timestamp", source = "timestamp", qualifiedByName = "instantToIso")
    AuditLogResponse toResponse(AuditLog auditLog);

    @Named("instantToIso")
    default String instantToIso(java.time.Instant instant) {
        return DateTimeUtil.toIso(instant);
    }

    @Named("userSnapshot")
    default AuditLogUserSnapshot userSnapshot(User user) {
        if (user == null) {
            return null;
        }
        AuditLogRoleSnapshot role = null;
        Role userRole = user.getRole();
        if (userRole != null) {
            role = AuditLogRoleSnapshot.builder()
                    .id(userRole.getId())
                    .name(userRole.getName())
                    .description(userRole.getDescription())
                    .build();
        }
        AuditLogDepartmentSnapshot department = null;
        Department userDepartment = user.getDepartment();
        if (userDepartment != null) {
            department = AuditLogDepartmentSnapshot.builder()
                    .id(userDepartment.getId())
                    .name(userDepartment.getName())
                    .build();
        }
        return AuditLogUserSnapshot.builder()
                .id(user.getId())
                .username(user.getUsername())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .isActive(user.getActive())
                .role(role)
                .department(department)
                .createdAt(DateTimeUtil.toIso(user.getCreatedAt()))
                .updatedAt(DateTimeUtil.toIso(user.getUpdatedAt()))
                .build();
    }
}

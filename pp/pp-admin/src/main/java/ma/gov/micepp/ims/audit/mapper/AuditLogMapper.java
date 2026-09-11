package ma.gov.micepp.ims.audit.mapper;

import java.util.Map;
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

    @Mapping(target = "user", source = ".", qualifiedByName = "userOrMetaSnapshot")
    @Mapping(target = "timestamp", source = "timestamp", qualifiedByName = "instantToIso")
    AuditLogResponse toResponse(AuditLog auditLog);

    @Named("instantToIso")
    default String instantToIso(java.time.Instant instant) {
        return DateTimeUtil.toIso(instant);
    }

    @Named("userOrMetaSnapshot")
    default AuditLogUserSnapshot userOrMetaSnapshot(AuditLog log) {
        if (log == null) {
            return null;
        }
        AuditLogUserSnapshot fromUser = userSnapshot(log.getUser());
        if (fromUser != null) {
            return fromUser;
        }
        return snapshotFromMeta(log.getMeta());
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

    default AuditLogUserSnapshot snapshotFromMeta(Map<String, Object> meta) {
        if (meta == null || meta.isEmpty()) {
            return null;
        }
        String username = str(meta.get("actor_username"));
        if (username == null) {
            username = str(meta.get("username"));
        }
        String fullName = str(meta.get("actor_full_name"));
        String email = str(meta.get("actor_email"));
        String roleName = str(meta.get("actor_role"));
        String deptName = str(meta.get("actor_department"));
        if (username == null && fullName == null && email == null) {
            return null;
        }
        AuditLogRoleSnapshot role = roleName == null
                ? null
                : AuditLogRoleSnapshot.builder().name(roleName).build();
        AuditLogDepartmentSnapshot department = deptName == null
                ? null
                : AuditLogDepartmentSnapshot.builder().name(deptName).build();
        return AuditLogUserSnapshot.builder()
                .id(parseInt(meta.get("actor_id")))
                .username(username)
                .fullName(fullName)
                .email(email)
                .isActive(parseBool(meta.get("actor_active")))
                .role(role)
                .department(department)
                .build();
    }

    private static String str(Object v) {
        if (v == null) {
            return null;
        }
        String s = String.valueOf(v).trim();
        return s.isEmpty() || "null".equalsIgnoreCase(s) ? null : s;
    }

    private static Integer parseInt(Object v) {
        String s = str(v);
        if (s == null) {
            return null;
        }
        try {
            return Integer.valueOf(s);
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    private static Boolean parseBool(Object v) {
        if (v instanceof Boolean b) {
            return b;
        }
        String s = str(v);
        if (s == null) {
            return null;
        }
        if ("true".equalsIgnoreCase(s) || "1".equals(s)) {
            return true;
        }
        if ("false".equalsIgnoreCase(s) || "0".equals(s)) {
            return false;
        }
        return null;
    }
}

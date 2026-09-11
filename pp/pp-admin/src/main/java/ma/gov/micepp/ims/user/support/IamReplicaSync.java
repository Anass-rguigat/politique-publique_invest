package ma.gov.micepp.ims.user.support;

import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.domain.entity.User;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Keeps IAM read-models (users / departments) aligned across PP microservice databases
 * so role + department RBAC remains consistent outside pp-admin.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class IamReplicaSync {

    private static final List<String> REPLICA_DBS = List.of(
            "pp_cncpp_db",
            "pp_cms_db",
            "pp_notification_db");

    private final JdbcTemplate jdbcTemplate;

    public void upsertUser(User user) {
        if (user == null || user.getId() == null) {
            return;
        }
        for (String db : REPLICA_DBS) {
            try {
                int updated = jdbcTemplate.update(
                        """
                        UPDATE %s.users SET
                          username = ?, full_name = ?, email = ?, password_hash = ?,
                          is_active = ?, role_id = ?, department_id = ?
                        WHERE id = ?
                        """
                                .formatted(db),
                        user.getUsername(),
                        user.getFullName(),
                        user.getEmail(),
                        user.getPasswordHash(),
                        Boolean.TRUE.equals(user.getActive()),
                        user.getRoleId(),
                        user.getDepartmentId(),
                        user.getId());
                if (updated == 0) {
                    jdbcTemplate.update(
                            """
                            INSERT INTO %s.users
                              (id, token_version, username, full_name, email, password_hash,
                               is_active, role_id, department_id, created_at, updated_at)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(6), NOW(6))
                            """
                                    .formatted(db),
                            user.getId(),
                            user.getTokenVersion() == null ? 0 : user.getTokenVersion(),
                            user.getUsername(),
                            user.getFullName(),
                            user.getEmail(),
                            user.getPasswordHash(),
                            Boolean.TRUE.equals(user.getActive()),
                            user.getRoleId(),
                            user.getDepartmentId());
                }
            } catch (Exception ex) {
                log.warn("IAM user replica sync failed for {}: {}", db, ex.getMessage());
            }
        }
    }

    public void upsertDepartment(Department department) {
        if (department == null || department.getId() == null) {
            return;
        }
        for (String db : REPLICA_DBS) {
            try {
                int updated = jdbcTemplate.update(
                        """
                        UPDATE %s.departments SET
                          name = ?, abbr = ?, is_archived = ?, archived_at = ?
                        WHERE id = ?
                        """
                                .formatted(db),
                        department.getName(),
                        department.getAbbr(),
                        Boolean.TRUE.equals(department.getArchived()),
                        department.getArchivedAt() == null
                                ? null
                                : java.sql.Timestamp.from(department.getArchivedAt()),
                        department.getId());
                if (updated == 0) {
                    jdbcTemplate.update(
                            """
                            INSERT INTO %s.departments
                              (id, name, abbr, created_at, is_archived, archived_at)
                            VALUES (?, ?, ?, NOW(6), ?, ?)
                            """
                                    .formatted(db),
                            department.getId(),
                            department.getName(),
                            department.getAbbr(),
                            Boolean.TRUE.equals(department.getArchived()),
                            department.getArchivedAt() == null
                                    ? null
                                    : java.sql.Timestamp.from(department.getArchivedAt()));
                }
            } catch (Exception ex) {
                log.warn("IAM department replica sync failed for {}: {}", db, ex.getMessage());
            }
        }
    }
}

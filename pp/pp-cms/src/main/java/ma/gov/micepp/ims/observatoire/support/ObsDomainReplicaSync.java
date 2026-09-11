package ma.gov.micepp.ims.observatoire.support;

import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsDomain;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Politiques CNCPP reference obs_domains; keep a read-model copy in cncpp + admin DBs.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class ObsDomainReplicaSync {

    private static final List<String> REPLICA_DBS = List.of("pp_cncpp_db", "pp_admin_db");

    private final JdbcTemplate jdbcTemplate;

    public void upsert(ObsDomain domain) {
        if (domain == null || domain.getId() == null) {
            return;
        }
        Integer departmentId = domain.getDepartmentId();
        if (departmentId == null && domain.getDepartment() != null) {
            departmentId = domain.getDepartment().getId();
        }
        for (String db : REPLICA_DBS) {
            try {
                int updated = jdbcTemplate.update(
                        """
                        UPDATE %s.obs_domains SET
                          slug = ?, label = ?, icon_key = ?, intro_short = ?,
                          department_id = ?, updated_at = NOW(6)
                        WHERE id = ?
                        """
                                .formatted(db),
                        domain.getSlug(),
                        domain.getLabel(),
                        domain.getIconKey(),
                        domain.getIntroShort(),
                        departmentId,
                        domain.getId());
                if (updated == 0) {
                    jdbcTemplate.update(
                            """
                            INSERT INTO %s.obs_domains
                              (id, slug, label, icon_key, intro_short, department_id, created_at, updated_at)
                            VALUES (?, ?, ?, ?, ?, ?, NOW(6), NOW(6))
                            """
                                    .formatted(db),
                            domain.getId(),
                            domain.getSlug(),
                            domain.getLabel(),
                            domain.getIconKey(),
                            domain.getIntroShort(),
                            departmentId);
                }
            } catch (Exception ex) {
                log.warn("obs_domains replica sync failed for {}: {}", db, ex.getMessage());
            }
        }
    }

    public void delete(Integer domainId) {
        if (domainId == null) {
            return;
        }
        for (String db : REPLICA_DBS) {
            try {
                jdbcTemplate.update("DELETE FROM %s.obs_domains WHERE id = ?".formatted(db), domainId);
            } catch (Exception ex) {
                log.warn("obs_domains replica delete failed for {}: {}", db, ex.getMessage());
            }
        }
    }
}

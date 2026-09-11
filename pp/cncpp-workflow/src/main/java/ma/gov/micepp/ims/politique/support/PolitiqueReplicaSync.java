package ma.gov.micepp.ims.politique.support;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.sql.Timestamp;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.gov.micepp.ims.domain.entity.PolitiquePublique;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * OBS indicateurs pick from politiques_publiques in pp-cms; admin dashboard also reads them.
 * Keep read-model copies after CNCPP writes.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class PolitiqueReplicaSync {

    private static final List<String> REPLICA_DBS = List.of("pp_cms_db", "pp_admin_db");

    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public void upsert(PolitiquePublique pol) {
        if (pol == null || pol.getId() == null) {
            return;
        }
        String metaJson;
        try {
            metaJson = objectMapper.writeValueAsString(
                    pol.getPolicyMeta() == null ? java.util.Map.of() : pol.getPolicyMeta());
        } catch (Exception ex) {
            log.warn("politique replica: cannot serialize policy_meta: {}", ex.getMessage());
            return;
        }
        Timestamp deletedAt = pol.getDeletedAt() == null ? null : Timestamp.from(pol.getDeletedAt());
        for (String db : REPLICA_DBS) {
            try {
                int updated = jdbcTemplate.update(
                        """
                        UPDATE %s.politiques_publiques SET
                          department_id = ?, domain_id = ?, created_by_user_id = ?,
                          source = ?, canonical_key = ?, referentiel_title = ?,
                          policy_meta = ?, deleted_at = ?, updated_at = NOW(6)
                        WHERE id = ?
                        """
                                .formatted(db),
                        pol.getDepartmentId(),
                        pol.getDomainId(),
                        pol.getCreatedByUserId(),
                        pol.getSource(),
                        pol.getCanonicalKey(),
                        pol.getReferentielTitle(),
                        metaJson,
                        deletedAt,
                        pol.getId());
                if (updated == 0) {
                    jdbcTemplate.update(
                            """
                            INSERT INTO %s.politiques_publiques
                              (id, department_id, domain_id, created_by_user_id, source, canonical_key,
                               referentiel_title, policy_meta, deleted_at, created_at, updated_at)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(6), NOW(6))
                            """
                                    .formatted(db),
                            pol.getId(),
                            pol.getDepartmentId(),
                            pol.getDomainId(),
                            pol.getCreatedByUserId(),
                            pol.getSource(),
                            pol.getCanonicalKey(),
                            pol.getReferentielTitle(),
                            metaJson,
                            deletedAt);
                }
            } catch (Exception ex) {
                log.warn("politique replica sync failed for {}: {}", db, ex.getMessage());
            }
        }
    }
}

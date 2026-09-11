package ma.gov.micepp.ims.admin.repository;

import ma.gov.micepp.ims.domain.entity.RisqueSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RisqueSubmissionRepository extends JpaRepository<RisqueSubmission, Integer> {

    long countByDeletedAtIsNull();

    long countByDeletedAtIsNullAndStatus(String status);
}

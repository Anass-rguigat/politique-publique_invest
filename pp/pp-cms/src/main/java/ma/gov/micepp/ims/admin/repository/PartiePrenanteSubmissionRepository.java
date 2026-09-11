package ma.gov.micepp.ims.admin.repository;

import ma.gov.micepp.ims.domain.entity.PartiePrenanteSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PartiePrenanteSubmissionRepository extends JpaRepository<PartiePrenanteSubmission, Integer> {

    long countByDeletedAtIsNull();

    long countByDeletedAtIsNullAndStatus(String status);
}

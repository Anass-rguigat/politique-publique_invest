package ma.gov.micepp.ims.admin.repository;

import ma.gov.micepp.ims.domain.entity.InterdependanceSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InterdependanceSubmissionRepository extends JpaRepository<InterdependanceSubmission, Integer> {

    long countByDeletedAtIsNull();

    long countByDeletedAtIsNullAndStatus(String status);
}

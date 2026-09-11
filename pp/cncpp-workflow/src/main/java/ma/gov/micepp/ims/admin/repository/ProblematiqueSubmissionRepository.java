package ma.gov.micepp.ims.admin.repository;

import ma.gov.micepp.ims.domain.entity.ProblematiqueSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProblematiqueSubmissionRepository extends JpaRepository<ProblematiqueSubmission, Integer> {

    long countByDeletedAtIsNull();

    long countByDeletedAtIsNullAndStatus(String status);

    java.util.Optional<ProblematiqueSubmission> findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(
            Integer politiquePubliqueId);
}

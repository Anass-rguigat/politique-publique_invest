package ma.gov.micepp.ims.admin.repository;

import ma.gov.micepp.ims.domain.entity.EvaluationNoteSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EvaluationNoteSubmissionRepository extends JpaRepository<EvaluationNoteSubmission, Integer> {

    long countByDeletedAtIsNull();

    long countByDeletedAtIsNullAndStatus(String status);

    java.util.Optional<EvaluationNoteSubmission> findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(
            Integer politiquePubliqueId);
}

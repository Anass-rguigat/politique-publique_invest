package ma.gov.micepp.ims.admin.repository;

import ma.gov.micepp.ims.domain.entity.FormalisationSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FormalisationSubmissionRepository extends JpaRepository<FormalisationSubmission, Integer> {

    long countByDeletedAtIsNull();

    long countByDeletedAtIsNullAndStatus(String status);

    java.util.Optional<FormalisationSubmission> findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(
            Integer politiquePubliqueId);
}

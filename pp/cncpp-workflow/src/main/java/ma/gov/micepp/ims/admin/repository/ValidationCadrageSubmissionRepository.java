package ma.gov.micepp.ims.admin.repository;

import ma.gov.micepp.ims.domain.entity.ValidationCadrageSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ValidationCadrageSubmissionRepository extends JpaRepository<ValidationCadrageSubmission, Integer> {

    long countByDeletedAtIsNull();

    long countByDeletedAtIsNullAndStatus(String status);

    java.util.Optional<ValidationCadrageSubmission>
            findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(Integer politiquePubliqueId);
}

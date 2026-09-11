package ma.gov.micepp.ims.admin.repository;

import ma.gov.micepp.ims.domain.entity.ChecklistAdoptionSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChecklistAdoptionSubmissionRepository extends JpaRepository<ChecklistAdoptionSubmission, Integer> {

    long countByDeletedAtIsNull();

    long countByDeletedAtIsNullAndStatus(String status);

    java.util.Optional<ChecklistAdoptionSubmission>
            findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(Integer politiquePubliqueId);
}

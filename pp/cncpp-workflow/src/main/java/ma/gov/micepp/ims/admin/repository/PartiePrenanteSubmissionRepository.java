package ma.gov.micepp.ims.admin.repository;

import java.util.List;
import java.util.Optional;
import ma.gov.micepp.ims.domain.entity.PartiePrenanteSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PartiePrenanteSubmissionRepository extends JpaRepository<PartiePrenanteSubmission, Integer> {

    long countByDeletedAtIsNull();

    long countByDeletedAtIsNullAndStatus(String status);

    @Query(
            "SELECT s FROM PartiePrenanteSubmission s LEFT JOIN FETCH s.refPolitiquePublique "
                    + "WHERE s.status = :status AND s.deletedAt IS NULL ORDER BY s.id DESC")
    List<PartiePrenanteSubmission> findByStatusAndDeletedAtIsNullOrderByIdDesc(@Param("status") String status);

    @Query(
            "SELECT s FROM PartiePrenanteSubmission s LEFT JOIN FETCH s.refPolitiquePublique "
                    + "WHERE s.id = :id AND s.status = :status AND s.deletedAt IS NULL")
    Optional<PartiePrenanteSubmission> findByIdAndStatusAndDeletedAtIsNull(
            @Param("id") Integer id, @Param("status") String status);

    Optional<PartiePrenanteSubmission> findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(
            Integer politiquePubliqueId);
}

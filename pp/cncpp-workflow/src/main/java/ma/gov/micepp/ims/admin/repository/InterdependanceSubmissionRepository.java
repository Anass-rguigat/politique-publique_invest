package ma.gov.micepp.ims.admin.repository;

import java.util.List;
import java.util.Optional;
import ma.gov.micepp.ims.domain.entity.InterdependanceSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface InterdependanceSubmissionRepository extends JpaRepository<InterdependanceSubmission, Integer> {

    long countByDeletedAtIsNull();

    long countByDeletedAtIsNullAndStatus(String status);

    @Query(
            "SELECT s FROM InterdependanceSubmission s LEFT JOIN FETCH s.refPolitiquePublique "
                    + "WHERE s.status = :status AND s.deletedAt IS NULL ORDER BY s.id DESC")
    List<InterdependanceSubmission> findByStatusAndDeletedAtIsNullOrderByIdDesc(@Param("status") String status);

    @Query(
            "SELECT s FROM InterdependanceSubmission s LEFT JOIN FETCH s.refPolitiquePublique "
                    + "WHERE s.id = :id AND s.status = :status AND s.deletedAt IS NULL")
    Optional<InterdependanceSubmission> findByIdAndStatusAndDeletedAtIsNull(
            @Param("id") Integer id, @Param("status") String status);

    Optional<InterdependanceSubmission> findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(
            Integer politiquePubliqueId);
}

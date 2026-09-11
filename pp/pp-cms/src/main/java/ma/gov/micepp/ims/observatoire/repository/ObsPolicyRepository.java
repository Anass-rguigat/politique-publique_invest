package ma.gov.micepp.ims.observatoire.repository;

import java.util.List;
import java.util.Optional;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ObsPolicyRepository
        extends JpaRepository<ObsPolicy, Integer>, JpaSpecificationExecutor<ObsPolicy> {

    @Query("SELECT p.workflowStatus, COUNT(p) FROM ObsPolicy p GROUP BY p.workflowStatus")
    List<Object[]> countByWorkflowStatusGrouped();

    Optional<ObsPolicy> findBySlug(String slug);

    boolean existsByPolitiquePubliqueId(Integer politiquePubliqueId);

    @Query("SELECT CASE WHEN COUNT(p) > 0 THEN true ELSE false END FROM ObsPolicy p "
            + "WHERE p.politiquePubliqueId = :politiqueId AND p.id <> :excludeId")
    boolean existsByPolitiquePubliqueIdAndIdNot(
            @Param("politiqueId") Integer politiquePubliqueId, @Param("excludeId") Integer excludeId);

    long countByWorkflowStatus(String workflowStatus);

    List<ObsPolicy> findByWorkflowStatus(String workflowStatus);

    List<ObsPolicy> findByDomainIdAndWorkflowStatus(Integer domainId, String workflowStatus);

    List<ObsPolicy> findByDepartmentIdAndWorkflowStatus(Integer departmentId, String workflowStatus);

    List<ObsPolicy> findByMinistryIdAndWorkflowStatus(Integer ministryId, String workflowStatus);

    @Query("SELECT DISTINCT p.id FROM ObsPolicy p JOIN p.domainLinks dl WHERE dl.id.domainId = :domainId")
    List<Integer> findPolicyIdsByDomainId(@Param("domainId") Integer domainId);

    @Query("SELECT DISTINCT p.id FROM ObsPolicy p JOIN p.ministryLinks ml WHERE ml.id.ministryId = :ministryId")
    List<Integer> findPolicyIdsByMinistryId(@Param("ministryId") Integer ministryId);
}

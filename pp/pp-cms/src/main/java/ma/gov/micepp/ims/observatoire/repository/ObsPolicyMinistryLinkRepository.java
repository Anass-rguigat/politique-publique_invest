package ma.gov.micepp.ims.observatoire.repository;

import java.util.List;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyMinistryLink;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyMinistryLinkId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ObsPolicyMinistryLinkRepository extends JpaRepository<ObsPolicyMinistryLink, ObsPolicyMinistryLinkId> {
    List<ObsPolicyMinistryLink> findByIdMinistryIdOrderBySortOrderAsc(Integer ministryId);

    List<ObsPolicyMinistryLink> findByIdPolicyIdOrderBySortOrderAsc(Integer policyId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("DELETE FROM ObsPolicyMinistryLink l WHERE l.id.policyId = :policyId")
    void deleteByPolicyId(@Param("policyId") Integer policyId);
}

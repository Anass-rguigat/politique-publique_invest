package ma.gov.micepp.ims.observatoire.repository;

import java.util.List;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyDomainLink;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyDomainLinkId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ObsPolicyDomainLinkRepository extends JpaRepository<ObsPolicyDomainLink, ObsPolicyDomainLinkId> {
    List<ObsPolicyDomainLink> findByIdDomainIdOrderBySortOrderAsc(Integer domainId);

    List<ObsPolicyDomainLink> findByIdPolicyIdOrderBySortOrderAsc(Integer policyId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("DELETE FROM ObsPolicyDomainLink l WHERE l.id.policyId = :policyId")
    void deleteByPolicyId(@Param("policyId") Integer policyId);
}

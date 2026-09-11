package ma.gov.micepp.ims.observatoire.repository;

import ma.gov.micepp.ims.observatoire.domain.entity.ObsCartographyNode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ObsCartographyNodeRepository extends JpaRepository<ObsCartographyNode, Integer> {

    @Query("SELECT COUNT(DISTINCT n.obsDomainId) FROM ObsCartographyNode n")
    long countDistinctObsDomainIds();

    java.util.List<ObsCartographyNode> findByObsDomainIdOrderByIdAsc(Integer obsDomainId);

    @Query("""
            SELECT DISTINCT n.obsDomainId FROM ObsCartographyNode n
            WHERE n.parentId IS NULL
              AND n.label IS NOT NULL
              AND TRIM(n.label) <> ''
              AND LOWER(TRIM(n.label)) <> 'null'
            """)
    java.util.List<Integer> findDomainIdsWithRootNodes();

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE ObsCartographyNode n SET n.parent = null WHERE n.obsDomainId = :domainId")
    void detachParentsByDomainId(@Param("domainId") Integer domainId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("DELETE FROM ObsCartographyNode n WHERE n.obsDomainId = :domainId")
    void deleteByObsDomainId(@Param("domainId") Integer domainId);
}

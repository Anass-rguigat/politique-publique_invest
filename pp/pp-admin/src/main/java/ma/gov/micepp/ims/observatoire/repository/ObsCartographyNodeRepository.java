package ma.gov.micepp.ims.observatoire.repository;

import ma.gov.micepp.ims.observatoire.domain.entity.ObsCartographyNode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ObsCartographyNodeRepository extends JpaRepository<ObsCartographyNode, Integer> {

    @Query("SELECT COUNT(DISTINCT n.obsDomainId) FROM ObsCartographyNode n")
    long countDistinctObsDomainIds();

    java.util.List<ObsCartographyNode> findByObsDomainIdOrderByIdAsc(Integer obsDomainId);

    @Query("SELECT DISTINCT n.obsDomainId FROM ObsCartographyNode n WHERE n.parentId IS NULL")
    java.util.List<Integer> findDomainIdsWithRootNodes();
}

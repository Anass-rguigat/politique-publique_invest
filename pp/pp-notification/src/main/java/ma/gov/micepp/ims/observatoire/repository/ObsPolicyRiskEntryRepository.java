package ma.gov.micepp.ims.observatoire.repository;

import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyRiskEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ObsPolicyRiskEntryRepository extends JpaRepository<ObsPolicyRiskEntry, Integer> {

    @Query("SELECT COUNT(DISTINCT e.obsPolicyId) FROM ObsPolicyRiskEntry e")
    long countDistinctObsPolicyIds();

    java.util.List<ObsPolicyRiskEntry> findByObsPolicyIdOrderBySortOrderAsc(Integer obsPolicyId);
}

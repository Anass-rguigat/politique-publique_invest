package ma.gov.micepp.ims.observatoire.repository;

import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyInterdependenceEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ObsPolicyInterdependenceEntryRepository
        extends JpaRepository<ObsPolicyInterdependenceEntry, Integer> {

    @Query("SELECT COUNT(DISTINCT e.obsPolicyId) FROM ObsPolicyInterdependenceEntry e")
    long countDistinctObsPolicyIds();

    java.util.List<ObsPolicyInterdependenceEntry> findByObsPolicyIdOrderBySortOrderAsc(Integer obsPolicyId);
}

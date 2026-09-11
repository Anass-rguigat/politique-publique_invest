package ma.gov.micepp.ims.observatoire.repository;

import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicyStakeholderEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ObsPolicyStakeholderEntryRepository extends JpaRepository<ObsPolicyStakeholderEntry, Integer> {

    @Query("SELECT COUNT(DISTINCT e.obsPolicyId) FROM ObsPolicyStakeholderEntry e")
    long countDistinctObsPolicyIds();

    java.util.List<ObsPolicyStakeholderEntry> findByObsPolicyIdOrderBySortOrderAsc(Integer obsPolicyId);
}

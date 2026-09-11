package ma.gov.micepp.ims.observatoire.repository;

import java.util.Optional;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsMinistry;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ObsMinistryRepository extends JpaRepository<ObsMinistry, Integer> {

    Optional<ObsMinistry> findFirstByAbbrIgnoreCase(String abbr);

    Optional<ObsMinistry> findFirstByLabelIgnoreCase(String label);

    Optional<ObsMinistry> findFirstByLabelContainingIgnoreCaseOrderByIdAsc(String label);

    Optional<ObsMinistry> findFirstBySlugIgnoreCase(String slug);
}

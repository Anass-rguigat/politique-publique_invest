package ma.gov.micepp.ims.observatoire.repository;

import java.util.List;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsRegion;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ObsRegionRepository extends JpaRepository<ObsRegion, Integer> {
    List<ObsRegion> findAllByOrderBySortOrderAscIdAsc();
}

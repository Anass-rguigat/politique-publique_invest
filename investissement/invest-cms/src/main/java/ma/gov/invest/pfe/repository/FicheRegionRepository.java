package ma.gov.invest.pfe.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import ma.gov.invest.pfe.entity.FicheRegion;

public interface FicheRegionRepository extends JpaRepository<FicheRegion, String> {
    List<FicheRegion> findByPublishedTrueOrderByTitleAsc();
}

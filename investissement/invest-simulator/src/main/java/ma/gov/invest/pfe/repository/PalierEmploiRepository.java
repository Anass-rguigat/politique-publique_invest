package ma.gov.invest.pfe.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import ma.gov.invest.pfe.entity.PalierEmploi;

public interface PalierEmploiRepository extends JpaRepository<PalierEmploi, String> {
    List<PalierEmploi> findByPublishedTrueOrderByNameAsc();
}

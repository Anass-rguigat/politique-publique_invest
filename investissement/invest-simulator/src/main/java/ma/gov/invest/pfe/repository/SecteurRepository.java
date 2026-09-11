package ma.gov.invest.pfe.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import ma.gov.invest.pfe.entity.Secteur;

public interface SecteurRepository extends JpaRepository<Secteur, String> {
    List<Secteur> findByPublishedTrueOrderByNameAsc();

    List<Secteur> findByPublishedTrueAndPrimeTpmeTrueOrderByNameAsc();

    Optional<Secteur> findFirstByNameIgnoreCase(String name);
}

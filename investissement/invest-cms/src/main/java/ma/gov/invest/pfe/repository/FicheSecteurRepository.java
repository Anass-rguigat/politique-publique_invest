package ma.gov.invest.pfe.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import ma.gov.invest.pfe.entity.FicheSecteur;

public interface FicheSecteurRepository extends JpaRepository<FicheSecteur, String> {
    List<FicheSecteur> findByPublishedTrueOrderByTitleAsc();
}

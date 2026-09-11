package ma.gov.invest.pfe.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import ma.gov.invest.pfe.entity.TypeReferentiel;
import ma.gov.invest.pfe.entity.TypeReferentiel.Groupe;

public interface TypeReferentielRepository extends JpaRepository<TypeReferentiel, String> {
    List<TypeReferentiel> findByGroupeAndPublishedTrueOrderByNameAsc(Groupe groupe);

    List<TypeReferentiel> findByGroupeOrderByNameAsc(Groupe groupe);

    long countByGroupe(Groupe groupe);
}

package ma.gov.invest.pfe.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ma.gov.invest.pfe.entity.Projet;

public interface ProjetRepository extends JpaRepository<Projet, String>, JpaSpecificationExecutor<Projet> {

    @EntityGraph(attributePaths = "province")
    @Query("SELECT p FROM Projet p WHERE p.id = :id")
    Optional<Projet> findByIdWithProvince(@Param("id") String id);

    @Query("SELECT COUNT(p) FROM Projet p WHERE p.secteurLie.id = :id")
    long countBySecteurLieId(@Param("id") String id);

    @Query("SELECT COUNT(p) FROM Projet p WHERE p.region.id = :id")
    long countByRegionId(@Param("id") String id);

    @Query("SELECT COUNT(DISTINCT p.secteurLie.id) FROM Projet p WHERE p.published = true AND p.secteurLie IS NOT NULL")
    long countDistinctSecteurs();

    @Query("SELECT DISTINCT s FROM Projet p JOIN p.secteurLie s WHERE p.published = true ORDER BY s.name ASC")
    List<ma.gov.invest.pfe.entity.Secteur> findDistinctSecteursUsedByPublishedProjets();

    @Query("SELECT COUNT(DISTINCT p.region.id) FROM Projet p WHERE p.published = true AND p.region IS NOT NULL")
    long countDistinctRegions();

    @Query("SELECT COUNT(p) FROM Projet p WHERE p.published = true")
    long countPublished();

    @Query("SELECT p FROM Projet p WHERE p.secteurLie.id = :id")
    List<Projet> findBySecteurLieId(@Param("id") String id);

    @Query("SELECT p FROM Projet p WHERE p.region.id = :id")
    List<Projet> findByRegionId(@Param("id") String id);
}

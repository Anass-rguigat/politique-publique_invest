package ma.gov.invest.pfe.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ma.gov.invest.pfe.entity.Branche;

public interface BrancheRepository extends JpaRepository<Branche, String> {
    @Query("SELECT b FROM Branche b WHERE b.secteur.id = :id")
    List<Branche> findBySecteurId(@Param("id") String secteurId);

    List<Branche> findByPublishedTrueOrderByTitleAsc();
}

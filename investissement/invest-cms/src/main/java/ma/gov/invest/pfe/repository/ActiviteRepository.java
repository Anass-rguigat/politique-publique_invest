package ma.gov.invest.pfe.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ma.gov.invest.pfe.entity.Activite;

public interface ActiviteRepository extends JpaRepository<Activite, String> {
    @Query("SELECT a FROM Activite a WHERE a.branche.id = :id")
    List<Activite> findByBrancheId(@Param("id") String brancheId);

    List<Activite> findByPublishedTrueOrderByTitleAsc();
}

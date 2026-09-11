package ma.gov.invest.pfe.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import ma.gov.invest.pfe.entity.Pays;

public interface PaysRepository extends JpaRepository<Pays, String> {
    List<Pays> findByPublishedTrueOrderByNameAsc();
}

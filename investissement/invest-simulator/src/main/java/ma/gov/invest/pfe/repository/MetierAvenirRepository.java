package ma.gov.invest.pfe.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import ma.gov.invest.pfe.entity.MetierAvenir;

public interface MetierAvenirRepository extends JpaRepository<MetierAvenir, String> {
    List<MetierAvenir> findByPublishedTrueOrderByNameAsc();
}

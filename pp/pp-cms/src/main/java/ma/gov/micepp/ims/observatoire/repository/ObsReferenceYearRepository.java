package ma.gov.micepp.ims.observatoire.repository;

import java.util.List;
import java.util.Optional;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsReferenceYear;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ObsReferenceYearRepository extends JpaRepository<ObsReferenceYear, Integer> {

    Optional<ObsReferenceYear> findByYear(Integer year);

    List<ObsReferenceYear> findAllByOrderByYearDesc();

    List<ObsReferenceYear> findByIsDefaultTrue();
}

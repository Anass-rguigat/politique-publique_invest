package ma.gov.invest.pfe.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import ma.gov.invest.pfe.entity.Province;

public interface ProvinceRepository extends JpaRepository<Province, String> {
    List<Province> findByPublishedTrueOrderByTitleAsc();
}

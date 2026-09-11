package ma.gov.invest.pfe.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import ma.gov.invest.pfe.entity.DocumentReglementation;

public interface DocumentReglementationRepository extends JpaRepository<DocumentReglementation, String> {

    List<DocumentReglementation> findByProcedure_IdOrderByTitleAsc(String procedureId);
}

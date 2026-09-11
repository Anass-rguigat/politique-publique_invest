package ma.gov.invest.pfe.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import ma.gov.invest.pfe.entity.ProduitFinancier;

public interface ProduitFinancierRepository extends JpaRepository<ProduitFinancier, String> {}

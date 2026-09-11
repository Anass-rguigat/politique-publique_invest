package ma.gov.invest.pfe.service;

import java.util.Map;

import ma.gov.invest.pfe.entity.ProduitFinancier;

public interface ProduitFinancierService extends EntityService<ProduitFinancier> {

    Map<String, Object> bankSolutionsTaxonomies();

    Map<String, Object> bankSolutionsProduits(
        int page,
        int limit,
        String institution,
        String produit,
        String typeBanque,
        String typeProduit);
}

package ma.gov.invest.pfe.service;

import java.util.List;
import java.util.Map;

import ma.gov.invest.pfe.entity.FicheSecteur;

public interface FicheSecteurService extends EntityService<FicheSecteur> {

    List<Map<String, Object>> findPublishedForPortail();
}

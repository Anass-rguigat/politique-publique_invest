package ma.gov.invest.pfe.service;

import java.util.List;
import java.util.Map;

import ma.gov.invest.pfe.entity.Secteur;

public interface SecteurService extends EntityService<Secteur> {

    List<Map<String, Object>> findPublishedForPortail();
}

package ma.gov.invest.pfe.service;

import java.util.Map;

import ma.gov.invest.pfe.entity.Partenaire;

public interface PartenaireService extends EntityService<Partenaire> {

    Map<String, Object> partenaires();
}

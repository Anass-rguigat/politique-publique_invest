package ma.gov.invest.pfe.service;

import java.util.List;
import java.util.Map;

import ma.gov.invest.pfe.entity.PalierInvestissement;

public interface PalierInvestissementService extends EntityService<PalierInvestissement> {

    List<Map<String, Object>> findPublishedForPortail();
}

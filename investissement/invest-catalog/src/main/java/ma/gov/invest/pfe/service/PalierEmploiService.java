package ma.gov.invest.pfe.service;

import java.util.List;
import java.util.Map;

import ma.gov.invest.pfe.entity.PalierEmploi;

public interface PalierEmploiService extends EntityService<PalierEmploi> {

    List<Map<String, Object>> findPublishedForPortail();
}

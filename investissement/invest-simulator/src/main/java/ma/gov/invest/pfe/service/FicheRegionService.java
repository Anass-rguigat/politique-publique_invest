package ma.gov.invest.pfe.service;

import java.util.List;
import java.util.Map;

import ma.gov.invest.pfe.entity.FicheRegion;

public interface FicheRegionService extends EntityService<FicheRegion> {

    List<Map<String, Object>> findPublishedForPortail();
}

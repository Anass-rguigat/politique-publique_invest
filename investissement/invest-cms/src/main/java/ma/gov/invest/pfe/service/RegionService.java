package ma.gov.invest.pfe.service;

import java.util.List;
import java.util.Map;

import ma.gov.invest.pfe.entity.Region;

public interface RegionService extends EntityService<Region> {

    List<Map<String, Object>> findPublishedForPortail();
}

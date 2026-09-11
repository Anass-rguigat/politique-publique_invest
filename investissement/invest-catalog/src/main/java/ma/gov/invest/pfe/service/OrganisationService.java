package ma.gov.invest.pfe.service;

import java.util.List;
import java.util.Map;

import ma.gov.invest.pfe.entity.Organisation;

public interface OrganisationService extends EntityService<Organisation> {

    List<Map<String, Object>> findPublishedForPortail();
}

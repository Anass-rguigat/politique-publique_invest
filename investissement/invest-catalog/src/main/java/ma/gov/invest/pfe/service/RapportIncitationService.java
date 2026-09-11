package ma.gov.invest.pfe.service;

import java.util.Map;

import ma.gov.invest.pfe.entity.RapportIncitation;

public interface RapportIncitationService extends EntityService<RapportIncitation> {

    Map<String, Object> rapportsIncitation();
}

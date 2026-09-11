package ma.gov.invest.pfe.service;

import java.util.List;
import java.util.Map;

import ma.gov.invest.pfe.entity.MetierAvenir;

public interface MetierAvenirService extends EntityService<MetierAvenir> {

    List<Map<String, Object>> findPublishedForPortail();
}

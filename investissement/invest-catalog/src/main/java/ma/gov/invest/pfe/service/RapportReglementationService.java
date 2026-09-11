package ma.gov.invest.pfe.service;

import java.util.Map;

import ma.gov.invest.pfe.entity.RapportReglementation;

public interface RapportReglementationService extends EntityService<RapportReglementation> {

    Map<String, Object> rapportsReglementation();
}

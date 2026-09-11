package ma.gov.invest.pfe.service;

import java.util.Map;

import ma.gov.invest.pfe.entity.ProcedureReglementation;

public interface ProcedureReglementationService extends EntityService<ProcedureReglementation> {

    Map<String, Object> reglementationsDocuments();
}

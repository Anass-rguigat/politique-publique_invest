package ma.gov.invest.pfe.service;

import java.util.Map;

import ma.gov.invest.pfe.entity.MecanismeFinancement;

public interface MecanismeFinancementService extends EntityService<MecanismeFinancement> {

    Map<String, Object> mecanismesTaxonomies();

    Map<String, Object> mecanismesItems(
        int page,
        int limit,
        String typeSoutien,
        String typeOrganisme,
        String cibleNormalise,
        String organisme);
}

package ma.gov.invest.pfe.service;

import java.util.List;
import java.util.Map;

import ma.gov.invest.pfe.entity.PageContent;

public interface SectionPageService extends EntityService<PageContent> {

    Map<String, Object> homeHero();

    List<Map<String, Object>> homeDestinations();

    List<Map<String, Object>> homeHistoires();

    List<Map<String, Object>> homeEvenements();

    List<Map<String, Object>> pretInvestir();

    List<Map<String, Object>> regionChiffres(String regionId);

    Map<String, Object> eservicesPage(int offset, int limit, String typeId);

    List<Map<String, Object>> infrastructuresAll();

    Map<String, Object> heroInfrastructure();

    Map<String, Object> heroFiscalite();

    Map<String, Object> heroReglementation();

    Map<String, Object> heroEservice();

    Map<String, Object> heroAccords();

    Map<String, Object> heroFinancement();

    Map<String, Object> fiscaliteSection();

    Map<String, Object> heroCharte();

    Map<String, Object> heroTpme();
}

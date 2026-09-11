package ma.gov.invest.pfe.service;

import java.util.Map;

import ma.gov.invest.pfe.entity.Accord;

public interface AccordService extends EntityService<Accord> {

    Map<String, Object> accordsPage();

    Map<String, Object> accordsData();

    Map<String, Object> accordsStats();
}

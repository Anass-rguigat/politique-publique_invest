package ma.gov.invest.pfe.service;

import java.util.Map;

public interface SimulateurService {

    Map<String, Object> charteData();

    Map<String, Object> tpmeData();

    Map<String, Object> calculateCharte(Map<String, Object> input);

    Map<String, Object> calculateTpme(Map<String, Object> input);

    Map<String, Object> simulateurQuestions();

    Map<String, Object> simulateurCalculate(Map<String, Object> input);
}

package ma.gov.invest.pfe.service.impl;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.stereotype.Service;

import ma.gov.invest.pfe.service.AdminMetaService;

@Service
public class AdminMetaServiceImpl implements AdminMetaService {

    @Override
    public Map<String, String> entityTypes() {
        Map<String, String> m = new LinkedHashMap<>();
        m.put("projets", "Investment projects");
        m.put("regions", "Régions");
        m.put("secteurs", "Secteurs");
        m.put("paliers-investissement", "Paliers investissement");
        m.put("paliers-emploi", "Paliers emploi");
        m.put("provinces", "Provinces");
        m.put("metiers-avenir", "Métiers d'avenir");
        m.put("branches", "Branches");
        m.put("activites", "Activités");
        m.put("accords", "International agreements");
        m.put("sections-page", "Blocs de pages (toute la plateforme)");
        m.put("fiches-secteurs", "Sector landing pages");
        m.put("fiches-regions", "Region landing pages");
        m.put("organisations", "Project banks / organisms");
        m.put("partenaires", "Partners");
        m.put("solutions-bancaires", "Bank products");
        m.put("mecanismes", "Financing mechanisms");
        m.put("procedures", "Administrative procedures");
        m.put("rapports-reglementation", "Rapports réglementation");
        m.put("rapports-incitation", "Rapports incitation");
        m.put("pays", "Pays");
        m.put("types-accord", "Types d'accord");
        m.put("types-referentiel", "Types référentiel");
        m.put("documents-reglementation", "Documents réglementation");
        return m;
    }
}

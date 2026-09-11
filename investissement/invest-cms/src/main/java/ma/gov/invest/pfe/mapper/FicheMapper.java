package ma.gov.invest.pfe.mapper;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;
import ma.gov.invest.pfe.entity.FicheRegion;
import ma.gov.invest.pfe.entity.FicheSecteur;
import ma.gov.invest.pfe.support.FichierPathResolver;

@Component
@RequiredArgsConstructor
public class FicheMapper {

    private final FichierPathResolver fichierPathResolver;

    public Map<String, Object> toPortailDto(FicheSecteur fiche) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", fiche.getId());
        map.put("title", text(fiche.getTitle()));
        map.put("slug", text(fiche.getSlug()));
        map.put("tagline", text(fiche.getTagline()));
        map.put("description", text(fiche.getDescription()));
        map.put("stats", stats(
            fiche.getStatsLabel1(), fiche.getStatsValue1(),
            fiche.getStatsLabel2(), fiche.getStatsValue2(),
            fiche.getStatsLabel3(), fiche.getStatsValue3(),
            fiche.getStatsLabel4(), fiche.getStatsValue4()));
        map.put("heroImage", fichierPathResolver.resolveApiUrl(text(fiche.getFichierImage())));
        if (fiche.getSecteur() != null) {
            map.put("secteurId", fiche.getSecteur().getId());
            map.put("secteurName", fiche.getSecteur().getName());
        } else {
            map.put("secteurId", null);
            map.put("secteurName", "");
        }
        return map;
    }

    public Map<String, Object> toPortailDto(FicheRegion fiche) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", fiche.getId());
        map.put("title", text(fiche.getTitle()));
        map.put("slug", text(fiche.getSlug()));
        map.put("tagline", text(fiche.getTagline()));
        map.put("description", text(fiche.getDescription()));
        map.put("stats", stats(
            fiche.getStatsLabel1(), fiche.getStatsValue1(),
            fiche.getStatsLabel2(), fiche.getStatsValue2(),
            fiche.getStatsLabel3(), fiche.getStatsValue3(),
            fiche.getStatsLabel4(), fiche.getStatsValue4()));
        map.put("heroImage", fichierPathResolver.resolveApiUrl(text(fiche.getFichierImage())));
        if (fiche.getRegion() != null) {
            map.put("regionId", fiche.getRegion().getId());
            map.put("regionName", fiche.getRegion().getName());
        } else {
            map.put("regionId", null);
            map.put("regionName", "");
        }
        return map;
    }

    private List<Map<String, String>> stats(String l1, String v1, String l2, String v2,
        String l3, String v3, String l4, String v4) {
        List<Map<String, String>> list = new ArrayList<>();
        addStat(list, l1, v1);
        addStat(list, l2, v2);
        addStat(list, l3, v3);
        addStat(list, l4, v4);
        return list;
    }

    private void addStat(List<Map<String, String>> list, String label, String value) {
        if (label == null || label.isBlank() || value == null || value.isBlank()) {
            return;
        }
        list.add(Map.of("label", label.trim(), "value", value.trim()));
    }

    private String text(String value) {
        return value != null ? value : "";
    }
}

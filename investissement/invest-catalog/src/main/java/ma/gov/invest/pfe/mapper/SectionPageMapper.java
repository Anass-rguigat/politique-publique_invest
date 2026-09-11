package ma.gov.invest.pfe.mapper;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;
import ma.gov.invest.pfe.entity.PageContent;
import ma.gov.invest.pfe.entity.RapportIncitation;
import ma.gov.invest.pfe.entity.RapportReglementation;
import ma.gov.invest.pfe.support.FichierPathResolver;

@Component
@RequiredArgsConstructor
public class SectionPageMapper {

    private final FichierPathResolver fichierPathResolver;

    public Map<String, Object> heroLanding(PageContent page) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("title", text(page.getTitle()));
        map.put("mainTitle", text(page.getSubtitle()));
        map.put("description", text(page.getDescription()));
        map.put("stats", stats(page.getLabel1(), page.getValue1(), page.getLabel2(), page.getValue2(),
            page.getLabel3(), page.getValue3(), page.getLabel4(), page.getValue4()));
        return map;
    }

    public Map<String, Object> landingCard(PageContent page) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", page.getId());
        map.put("title", text(page.getTitle()));
        map.put("description", text(page.getDescription()));
        return map;
    }

    public Map<String, Object> histoire(PageContent page) {
        Map<String, Object> map = landingCard(page);
        map.put("speakerName", text(page.getSpeakerName()));
        map.put("imageUrl", fichierPathResolver.resolveApiUrl(text(page.getFichierImage())));
        return map;
    }

    public Map<String, Object> evenement(PageContent page) {
        Map<String, Object> map = landingCard(page);
        map.put("date", page.getEventDate() != null ? page.getEventDate() : "");
        map.put("linkUrl", text(page.getLinkUri()));
        map.put("imageUrl", fichierPathResolver.resolveApiUrl(text(page.getFichierImage())));
        return map;
    }

    public Map<String, Object> incitation(PageContent page) {
        Map<String, Object> map = landingCard(page);
        map.put("linkUrl", text(page.getLinkUri()));
        return map;
    }

    public Map<String, Object> regionChiffre(PageContent page) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", page.getId());
        map.put("label", text(page.getTitle()));
        map.put("value", text(page.getValue1()));
        return map;
    }

    public Map<String, Object> eservice(PageContent page) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", page.getId());
        map.put("title", text(page.getTitle()));
        map.put("desc", text(page.getDescription()));
        map.put("url", text(page.getLinkUri()));
        if (page.getTypeEservice() != null) {
            map.put("typeId", page.getTypeEservice().getId());
            map.put("typeName", page.getTypeEservice().getName());
        } else {
            map.put("typeId", null);
            map.put("typeName", "");
        }
        return map;
    }

    public Map<String, Object> infrastructure(PageContent page) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", page.getId());
        map.put("name", text(page.getTitle()));
        map.put("desc", text(page.getDescription()));
        map.put("website", text(page.getWebsite()));
        map.put("img", fichierPathResolver.resolveApiUrl(text(page.getFichierImage())));
        String regionSlug = page.getRegion() != null ? text(page.getRegion().getSlug()) : "";
        map.put("regionSlug", regionSlug);
        String typeName = page.getTypeInfra() != null ? page.getTypeInfra().getName() : "";
        map.put("typeId", page.getTypeInfra() != null ? page.getTypeInfra().getId() : null);
        map.put("typeName", typeName);
        map.put("type", infraTypeId(typeName));
        return map;
    }

    public Map<String, Object> financementHero(PageContent page) {
        Map<String, Object> map = kickerHero(page, 3, false);
        map.put("accent", text(page.getLabel4()));
        return map;
    }

    public Map<String, Object> kickerHero(PageContent page, int maxCards, boolean accentFromLabel1) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("kicker", text(page.getSubtitle()));
        map.put("title", text(page.getTitle()));
        map.put("description", text(page.getDescription()));
        if (accentFromLabel1) {
            map.put("accent", text(page.getLabel1()));
        }
        if (maxCards > 0) {
            List<Map<String, String>> cards = new ArrayList<>();
            addCard(cards, "1", page.getLabel1(), page.getValue1());
            addCard(cards, "2", page.getLabel2(), page.getValue2());
            addCard(cards, "3", page.getLabel3(), page.getValue3());
            if (maxCards > 3) {
                addCard(cards, "4", page.getLabel4(), page.getValue4());
            }
            map.put("cards", cards);
        }
        return map;
    }

    public Map<String, Object> simpleHero(PageContent page) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("title", text(page.getTitle()));
        map.put("description", text(page.getDescription()));
        map.put("imageUrl", fichierPathResolver.resolveApiUrl(text(page.getFichierImage())));
        return map;
    }

    public Map<String, Object> staticPage(PageContent page) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("title", text(page.getTitle()));
        map.put("subtitle", text(page.getSubtitle()));
        map.put("description", text(page.getDescription()));
        map.put("linkUrl", text(page.getLinkUri()));
        map.put("imageUrl", fichierPathResolver.resolveApiUrl(text(page.getFichierImage())));
        return map;
    }

    public Map<String, Object> simulateurHero(PageContent page) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("kicker", text(page.getSubtitle()));
        map.put("title", text(page.getTitle()));
        map.put("accent", text(page.getLabel1()));
        map.put("description", text(page.getDescription()));
        return map;
    }

    public Map<String, Object> rapportReglementation(RapportReglementation rapport) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", rapport.getId());
        map.put("title", text(rapport.getTitle()));
        map.put("subtitle", text(rapport.getSubtitle()));
        map.put("fileUrl", fichierPathResolver.resolveApiUrl(text(rapport.getFileUri())));
        return map;
    }

    public Map<String, Object> rapportIncitation(RapportIncitation rapport) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", rapport.getId());
        map.put("title", text(rapport.getTitle()));
        map.put("subtitle", text(rapport.getSubtitle()));
        map.put("fileUrl", fichierPathResolver.resolveApiUrl(text(rapport.getFileUri())));
        map.put("backgroundUrl", fichierPathResolver.resolveApiUrl(text(rapport.getFichierImage())));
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

    private void addCard(List<Map<String, String>> cards, String id, String label, String value) {
        if ((label == null || label.isBlank()) && (value == null || value.isBlank())) {
            return;
        }
        cards.add(Map.of("id", id, "label", text(label), "value", text(value)));
    }

    private String infraTypeId(String name) {
        if (name == null || name.isBlank()) {
            return "zone";
        }
        String normalized = name.toLowerCase();
        if (normalized.contains("cri") || normalized.contains("centre régional")) {
            return "cri";
        }
        if (normalized.contains("port")) {
            return "port";
        }
        if (normalized.contains("aéroport") || normalized.contains("aeroport")) {
            return "airport";
        }
        if (normalized.contains("agropole") || normalized.contains("agri")) {
            return "agri";
        }
        if (normalized.contains("énergie") || normalized.contains("energie")
            || normalized.contains("éolien") || normalized.contains("solaire")) {
            return "energie";
        }
        return "zone";
    }

    private String text(String value) {
        return value != null ? value : "";
    }
}

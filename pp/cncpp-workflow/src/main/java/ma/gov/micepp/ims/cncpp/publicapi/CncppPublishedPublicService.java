package ma.gov.micepp.ims.cncpp.publicapi;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.admin.repository.InterdependanceSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.PartiePrenanteSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.RisqueSubmissionRepository;
import ma.gov.micepp.ims.cncpp.workflow.CncppSubmissionWorkflowService;
import ma.gov.micepp.ims.domain.entity.CncppSubmission;
import ma.gov.micepp.ims.domain.entity.InterdependanceSubmission;
import ma.gov.micepp.ims.domain.entity.PartiePrenanteSubmission;
import ma.gov.micepp.ims.domain.entity.PolitiquePublique;
import ma.gov.micepp.ims.domain.entity.RisqueSubmission;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsDomain;
import ma.gov.micepp.ims.politique.support.PolitiqueMetaSupport;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CncppPublishedPublicService {

    public static final String POLICY_PREFIX = "cncpp-";

    private final InterdependanceSubmissionRepository interdependanceRepository;
    private final PartiePrenanteSubmissionRepository partiePrenanteRepository;
    private final RisqueSubmissionRepository risqueRepository;

    public CncppPublishedPublicService(
            InterdependanceSubmissionRepository interdependanceRepository,
            PartiePrenanteSubmissionRepository partiePrenanteRepository,
            RisqueSubmissionRepository risqueRepository) {
        this.interdependanceRepository = interdependanceRepository;
        this.partiePrenanteRepository = partiePrenanteRepository;
        this.risqueRepository = risqueRepository;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> list(String kind) {
        if ("interdependances".equals(kind)) {
            return interdependanceRepository
                    .findByStatusAndDeletedAtIsNullOrderByIdDesc(CncppSubmissionWorkflowService.STATUS_PUBLISHED)
                    .stream()
                    .map(this::interdependanceItem)
                    .filter(item -> item != null)
                    .toList();
        }
        if ("parties-prenantes".equals(kind)) {
            return partiePrenanteRepository
                    .findByStatusAndDeletedAtIsNullOrderByIdDesc(CncppSubmissionWorkflowService.STATUS_PUBLISHED)
                    .stream()
                    .map(this::stakeholderItem)
                    .filter(item -> item != null)
                    .toList();
        }
        if ("risques".equals(kind)) {
            return risqueRepository
                    .findByStatusAndDeletedAtIsNullOrderByIdDesc(CncppSubmissionWorkflowService.STATUS_PUBLISHED)
                    .stream()
                    .map(this::riskItem)
                    .filter(item -> item != null)
                    .toList();
        }
        return List.of();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> get(String kind, String policyKey) {
        Integer id = parsePolicyKey(policyKey);
        if (id == null) {
            return null;
        }
        if ("interdependances".equals(kind)) {
            return interdependanceRepository
                    .findByIdAndStatusAndDeletedAtIsNull(id, CncppSubmissionWorkflowService.STATUS_PUBLISHED)
                    .map(this::interdependanceItem)
                    .orElse(null);
        }
        if ("parties-prenantes".equals(kind)) {
            return partiePrenanteRepository
                    .findByIdAndStatusAndDeletedAtIsNull(id, CncppSubmissionWorkflowService.STATUS_PUBLISHED)
                    .map(this::stakeholderItem)
                    .orElse(null);
        }
        if ("risques".equals(kind)) {
            return risqueRepository
                    .findByIdAndStatusAndDeletedAtIsNull(id, CncppSubmissionWorkflowService.STATUS_PUBLISHED)
                    .map(this::riskItem)
                    .orElse(null);
        }
        return null;
    }

    public static Integer parsePolicyKey(String policyKey) {
        if (policyKey == null) {
            return null;
        }
        String s = policyKey.strip();
        if (!s.startsWith(POLICY_PREFIX)) {
            return null;
        }
        try {
            return Integer.parseInt(s.substring(POLICY_PREFIX.length()));
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    private Map<String, Object> interdependanceItem(InterdependanceSubmission sub) {
        List<Map<String, Object>> entries = new ArrayList<>();
        Object raw = payload(sub).get("entries");
        if (raw instanceof List<?> list) {
            int i = 0;
            for (Object item : list) {
                if (!(item instanceof Map<?, ?> row)) continue;
                Map<String, Object> entry = interdependenceEntry(row, "cncpp-" + sub.getId() + "-" + i, i);
                if (entry != null) {
                    entries.add(entry);
                    i += 1;
                }
            }
        }
        if (entries.isEmpty()) {
            return null;
        }
        Map<String, Object> out = baseItem(sub, "interdependances");
        out.put("entries", entries);
        out.put("source", "cncpp");
        return out;
    }

    private Map<String, Object> stakeholderItem(PartiePrenanteSubmission sub) {
        List<String> r1 = new ArrayList<>();
        List<String> r2 = new ArrayList<>();
        List<String> r3 = new ArrayList<>();
        List<String> r4 = new ArrayList<>();
        Map<String, Object> actorDescriptions = new LinkedHashMap<>();
        Object raw = payload(sub).get("parties");
        if (raw instanceof List<?> list) {
            for (Object item : list) {
                if (!(item instanceof Map<?, ?> row)) continue;
                String nom = text(row.get("nom"), row.get("actorCode"));
                if (nom.isBlank()) continue;
                int ring = ringLevel(row);
                if (ring == 1) r1.add(nom);
                else if (ring == 2) r2.add(nom);
                else if (ring == 3) r3.add(nom);
                else if (ring == 4) r4.add(nom);
                else continue;
                String desc = text(row.get("description"), row.get("contributions"));
                if (!desc.isBlank()) {
                    actorDescriptions.put(nom, desc);
                }
            }
        }
        if (r1.isEmpty() && r2.isEmpty() && r3.isEmpty() && r4.isEmpty()) {
            return null;
        }
        Map<String, Object> out = baseItem(sub, "parties-prenantes");
        out.put("primarie", r1);
        out.put("secondaire", r2);
        out.put("tertiaire", r3);
        out.put("outer", r4);
        out.put("actorDescriptions", actorDescriptions);
        out.put("source", "cncpp");
        return out;
    }

    private Map<String, Object> riskItem(RisqueSubmission sub) {
        List<Map<String, Object>> risks = new ArrayList<>();
        Object raw = payload(sub).get("risques");
        if (raw instanceof List<?> list) {
            int i = 0;
            for (Object item : list) {
                if (!(item instanceof Map<?, ?> row)) continue;
                int impact = riskLevel(row.get("impact"), row.get("coteImpact"));
                int probability = riskLevel(row.get("probability"), row.get("probabilite"));
                if (impact < 1 || probability < 1) continue;
                String title = text(row.get("title"), row.get("categorie"));
                if (title.isBlank()) title = "Risque " + (i + 1);
                String description = text(row.get("description"), row.get("descriptionPolitique"));
                Map<String, Object> risk = new LinkedHashMap<>();
                String id = "cncpp-rsk-" + sub.getId() + "-" + i;
                risk.put("id", id);
                risk.put("templateKey", id);
                risk.put("title", title);
                risk.put("impact", impact);
                risk.put("probability", probability);
                risk.put("description", description);
                risk.put("descriptionParagraphs", description.isBlank() ? List.of() : List.of(description));
                risks.add(risk);
                i += 1;
            }
        }
        if (risks.isEmpty()) {
            return null;
        }
        Map<String, Object> out = baseItem(sub, "risques");
        out.put("risks", risks);
        out.put("entries", risks);
        out.put("source", "cncpp");
        return out;
    }

    private Map<String, Object> baseItem(CncppSubmission sub, String kind) {
        Map<String, Object> out = new LinkedHashMap<>();
        Integer id = sub.getId();
        out.put("id", POLICY_PREFIX + id);
        out.put("policyKey", POLICY_PREFIX + id);
        out.put("policyTitle", politiqueTitle(sub));
        out.put("kind", kind);
        PolitiquePublique pol = sub.getRefPolitiquePublique();
        ObsDomain domain = pol == null ? null : pol.getDomain();
        if (domain != null) {
            out.put("domainId", domain.getId());
            out.put("domainSlug", domain.getSlug());
            out.put("domainLabel", domain.getLabel());
        } else {
            out.put("domainId", 0);
            out.put("domainSlug", "autres");
            out.put("domainLabel", "Autres");
        }
        return out;
    }

    private static Map<String, Object> payload(CncppSubmission sub) {
        return sub.getPayload() == null ? Map.of() : sub.getPayload();
    }

    private static String politiqueTitle(CncppSubmission sub) {
        PolitiquePublique pol = sub.getRefPolitiquePublique();
        if (pol == null) {
            return "Politique publique";
        }
        String title = PolitiqueMetaSupport.resolvedIntitule(pol.getPolicyMeta());
        if (title != null && !title.isBlank()) {
            return title;
        }
        if (pol.getReferentielTitle() != null && !pol.getReferentielTitle().isBlank()) {
            return pol.getReferentielTitle();
        }
        return "Politique #" + pol.getId();
    }

    private static Map<String, Object> interdependenceEntry(Map<?, ?> row, String id, int sortOrder) {
        String label = text(row.get("label"), row.get("nomPolitiqueExistante"));
        String department = text(row.get("department"), row.get("departementMinisteriel"));
        String linkType = normalizeLinkType(text(row.get("linkType"), row.get("link_type"), row.get("natureLien")));
        if (label.isBlank() || department.isBlank() || linkType == null) {
            return null;
        }
        Map<String, Object> entry = new LinkedHashMap<>();
        entry.put("id", id);
        entry.put("label", label);
        entry.put("department", department);
        entry.put("linkType", linkType);
        entry.put("description", text(row.get("description"), row.get("descriptionInterdependance"), row.get("descriptionLien")));
        entry.put("sortOrder", sortOrder);
        return entry;
    }

    private static String normalizeLinkType(String raw) {
        String s = fold(raw);
        if (s.isBlank()) return null;
        if (s.equals("synergie") || s.equals("complementarite") || s.equals("neutralite") || s.equals("chevauchement")) {
            return s;
        }
        if (s.contains("chevauchement")) return "chevauchement";
        if (s.contains("neutral")) return "neutralite";
        if (s.contains("synergie") && s.contains("complement")) return "synergie";
        if (s.contains("complement")) return "complementarite";
        if (s.contains("synergie")) return "synergie";
        return null;
    }

    private static int ringLevel(Map<?, ?> row) {
        Object raw = row.get("ringLevel");
        if (raw instanceof Number n && n.intValue() >= 1 && n.intValue() <= 4) {
            return n.intValue();
        }
        String s = fold(text(row.get("implication"), raw));
        if (s.matches("[1-4]")) return Integer.parseInt(s);
        if (s.contains("cocreer")) return 1;
        if (s.contains("concerter")) return 2;
        if (s.contains("consulter")) return 3;
        if (s.contains("informer")) return 4;
        return 0;
    }

    private static int riskLevel(Object... candidates) {
        for (Object raw : candidates) {
            if (raw instanceof Number n && n.intValue() >= 1 && n.intValue() <= 4) {
                return n.intValue();
            }
            String s = fold(raw);
            if (s.matches("[1-4]")) return Integer.parseInt(s);
            if (s.contains("tres probable") || s.contains("quasi certain") || s.contains("eleve")) return 4;
            if (s.contains("peu probable") || s.contains("modere")) return 2;
            if (s.contains("improbable") || s.contains("rare") || s.contains("faible")) return 1;
            if (s.contains("probable") || s.contains("substantiel")) return 3;
        }
        return 0;
    }

    private static String text(Object... values) {
        for (Object v : values) {
            if (v == null) continue;
            String s = String.valueOf(v).trim();
            if (!s.isEmpty() && !"null".equalsIgnoreCase(s)) {
                return s;
            }
        }
        return "";
    }

    private static String fold(Object raw) {
        if (raw == null) return "";
        String n = Normalizer.normalize(String.valueOf(raw), Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .toLowerCase()
                .trim();
        return n;
    }
}

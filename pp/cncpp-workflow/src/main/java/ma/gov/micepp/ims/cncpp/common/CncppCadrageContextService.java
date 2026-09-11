package ma.gov.micepp.ims.cncpp.common;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import ma.gov.micepp.ims.admin.repository.ChecklistAdoptionSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.EvaluationNoteSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.FormalisationSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.InterdependanceSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.PartiePrenanteSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.ProblematiqueSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.RisqueSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.ValidationCadrageSubmissionRepository;
import ma.gov.micepp.ims.common.exception.ConflictException;
import ma.gov.micepp.ims.domain.entity.ChecklistAdoptionSubmission;
import ma.gov.micepp.ims.domain.entity.CncppSubmission;
import ma.gov.micepp.ims.domain.entity.EvaluationNoteSubmission;
import ma.gov.micepp.ims.domain.entity.FormalisationSubmission;
import ma.gov.micepp.ims.domain.entity.InterdependanceSubmission;
import ma.gov.micepp.ims.domain.entity.PartiePrenanteSubmission;
import ma.gov.micepp.ims.domain.entity.PolitiquePublique;
import ma.gov.micepp.ims.domain.entity.ProblematiqueSubmission;
import ma.gov.micepp.ims.domain.entity.RisqueSubmission;
import ma.gov.micepp.ims.domain.entity.ValidationCadrageSubmission;
import ma.gov.micepp.ims.politique.mapper.PolitiquePubliqueMapper;
import ma.gov.micepp.ims.politique.support.PolitiqueMetaSupport;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CncppCadrageContextService {

    private static final String UNIQUE_MSG =
            "Cette politique publique a déjà une saisie de ce type. "
                    + "Une seule fiche est autorisée par politique : consultez-la ou, si elle a été rejetée, modifiez-la.";

    private static final List<String> OBJECTIFS_KEYS = List.of(
            "enonceProbleme",
            "objectifPrincipalPolitique",
            "objectifsSpecifiques",
            "resultatsAttendus");

    private final PolitiquePubliqueMapper mapper;
    private final ProblematiqueSubmissionRepository problematiqueRepository;
    private final ValidationCadrageSubmissionRepository validationCadrageRepository;
    private final InterdependanceSubmissionRepository interdependanceRepository;
    private final PartiePrenanteSubmissionRepository partiePrenanteRepository;
    private final RisqueSubmissionRepository risqueRepository;
    private final EvaluationNoteSubmissionRepository evaluationNoteRepository;
    private final FormalisationSubmissionRepository formalisationRepository;
    private final ChecklistAdoptionSubmissionRepository checklistRepository;

    public CncppCadrageContextService(
            PolitiquePubliqueMapper mapper,
            ProblematiqueSubmissionRepository problematiqueRepository,
            ValidationCadrageSubmissionRepository validationCadrageRepository,
            InterdependanceSubmissionRepository interdependanceRepository,
            PartiePrenanteSubmissionRepository partiePrenanteRepository,
            RisqueSubmissionRepository risqueRepository,
            EvaluationNoteSubmissionRepository evaluationNoteRepository,
            FormalisationSubmissionRepository formalisationRepository,
            ChecklistAdoptionSubmissionRepository checklistRepository) {
        this.mapper = mapper;
        this.problematiqueRepository = problematiqueRepository;
        this.validationCadrageRepository = validationCadrageRepository;
        this.interdependanceRepository = interdependanceRepository;
        this.partiePrenanteRepository = partiePrenanteRepository;
        this.risqueRepository = risqueRepository;
        this.evaluationNoteRepository = evaluationNoteRepository;
        this.formalisationRepository = formalisationRepository;
        this.checklistRepository = checklistRepository;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> build(PolitiquePublique pol) {
        Integer pid = pol.getId();
        ProblematiqueSubmission prob = problematiqueRepository
                .findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(pid)
                .orElse(null);
        ValidationCadrageSubmission vcd = validationCadrageRepository
                .findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(pid)
                .orElse(null);
        InterdependanceSubmission inter = interdependanceRepository
                .findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(pid)
                .orElse(null);
        PartiePrenanteSubmission pp = partiePrenanteRepository
                .findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(pid)
                .orElse(null);
        RisqueSubmission rsk = risqueRepository
                .findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(pid)
                .orElse(null);
        EvaluationNoteSubmission evn = evaluationNoteRepository
                .findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(pid)
                .orElse(null);
        FormalisationSubmission frm = formalisationRepository
                .findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(pid)
                .orElse(null);
        ChecklistAdoptionSubmission chk = checklistRepository
                .findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(pid)
                .orElse(null);

        Map<String, Object> note = firstNote(vcd);
        Map<String, Object> flags = new LinkedHashMap<>();
        flags.put("problematiquesComplete", contenuHasValue(payload(prob).get("contenu")));
        flags.put("validationCadrageComplete", vcd != null && noteHasObjectifs(note));
        flags.put("interdependancesComplete", listHasRows(payload(inter).get("entries")));
        flags.put("partiesPrenantesComplete", listHasRows(payload(pp).get("parties")));
        flags.put("risquesComplete", listHasRows(payload(rsk).get("risques")));
        flags.put("evaluationNoteComplete", contenuHasValue(payload(evn).get("contenu")));
        flags.put("formalisationExAnteComplete", contenuHasValue(payload(frm).get("contenu")));
        flags.put("checklistAdoptionComplete", contenuHasValue(payload(chk).get("contenu")));

        Map<String, Object> merged = new LinkedHashMap<>();
        if (vcd != null && vcd.getPayload() != null) {
            merged.putAll(vcd.getPayload());
        } else {
            merged.put("noteCadrage", note);
            merged.put("notesCadrage", note.isEmpty() ? List.of() : List.of(note));
            merged.put("interdependancesMatrice", null);
            merged.put("partiesPrenantesMatrice", null);
            merged.put("risquesMatrice", null);
        }
        if (inter != null) {
            Object entries = payload(inter).get("entries");
            merged.put("interdependancesMatrice", Map.of("entries", entries instanceof List<?> list ? list : List.of()));
        }
        if (pp != null) {
            Object parties = payload(pp).get("parties");
            merged.put("partiesPrenantesMatrice", Map.of("parties", parties instanceof List<?> list ? list : List.of()));
        }
        if (rsk != null) {
            Object risques = payload(rsk).get("risques");
            merged.put("risquesMatrice", Map.of("risques", risques instanceof List<?> list ? list : List.of()));
        }
        if (prob != null && payload(prob).get("contenu") instanceof Map<?, ?> contenu) {
            Map<String, Object> noteMerged = new LinkedHashMap<>(note);
            for (Map.Entry<?, ?> e : contenu.entrySet()) {
                String key = String.valueOf(e.getKey());
                Object current = noteMerged.get(key);
                if (current == null || String.valueOf(current).isBlank()) {
                    noteMerged.put(key, e.getValue());
                }
            }
            merged.put("noteCadrage", noteMerged);
            merged.put("notesCadrage", List.of(noteMerged));
        }
        merged.put("policyMeta", PolitiqueMetaSupport.publicPolicyMeta(pol.getPolicyMeta()));

        Map<String, Object> submissions = new LinkedHashMap<>();
        submissions.put("problematiques", serialize(prob, "problematiques", null));
        submissions.put("validation-cadrage", serialize(vcd, "validation-cadrage", null));
        submissions.put("interdependances", serialize(inter, "interdependances", null));
        submissions.put("parties-prenantes", serialize(pp, "parties-prenantes", null));
        submissions.put("risques", serialize(rsk, "risques", null));
        submissions.put("evaluationNote", serialize(evn, "evaluation-note", "EVN"));
        submissions.put("formalisationExAnte", serialize(frm, "formalisation-ex-ante", "FRM"));
        submissions.put("checklistAdoption", serialize(chk, "checklist-adoption", "CHK"));

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("politique", mapper.toListItem(pol));
        out.put("flags", flags);
        out.put("submissions", submissions);
        out.put("validationPayload", merged);
        return out;
    }

    public Optional<? extends CncppSubmission> latest(ActivityType type, Integer politiqueId) {
        if (politiqueId == null || type == null) {
            return Optional.empty();
        }
        return switch (type) {
            case PROBLEMATIQUES ->
                problematiqueRepository.findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(politiqueId);
            case VALIDATION_CADRAGE ->
                validationCadrageRepository.findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(
                        politiqueId);
            case INTERDEPENDANCES ->
                interdependanceRepository.findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(
                        politiqueId);
            case PARTIES_PRENANTES ->
                partiePrenanteRepository.findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(
                        politiqueId);
            case RISQUES ->
                risqueRepository.findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(politiqueId);
            case EVALUATION_NOTE ->
                evaluationNoteRepository.findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(
                        politiqueId);
            case FORMALISATION_EX_ANTE ->
                formalisationRepository.findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(
                        politiqueId);
            case CHECKLIST_ADOPTION ->
                checklistRepository.findFirstByPolitiquePubliqueIdAndDeletedAtIsNullOrderByUpdatedAtDesc(politiqueId);
        };
    }

    public void assertUniqueForPolitique(ActivityType type, Integer politiqueId, Integer excludeId) {
        if (politiqueId == null) {
            return;
        }
        Optional<? extends CncppSubmission> existing = latest(type, politiqueId);
        if (existing.isEmpty()) {
            return;
        }
        Integer existingId = existing.get().getId();
        if (excludeId != null && excludeId.equals(existingId)) {
            return;
        }
        throw new ConflictException(UNIQUE_MSG);
    }

    private static Map<String, Object> serialize(CncppSubmission sub, String activity, String prefixOverride) {
        if (sub == null) {
            return null;
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("activity", activity);
        out.put("id", sub.getId());
        String prefix = prefixOverride != null ? prefixOverride : activity;
        out.put("publicId", prefix + "-" + sub.getId());
        out.put("payload", sub.getPayload() == null ? Map.of() : sub.getPayload());
        out.put("status", sub.getStatus());
        out.put("updated_at", sub.getUpdatedAt() != null ? sub.getUpdatedAt().toString() : null);
        return out;
    }

    private static Map<String, Object> payload(CncppSubmission sub) {
        return sub == null || sub.getPayload() == null ? Map.of() : sub.getPayload();
    }

    private static Map<String, Object> firstNote(ValidationCadrageSubmission vcd) {
        if (vcd == null || vcd.getPayload() == null) {
            return Map.of();
        }
        Object notes = vcd.getPayload().get("notesCadrage");
        if (notes instanceof List<?> list && !list.isEmpty() && list.get(0) instanceof Map<?, ?> first) {
            Map<String, Object> out = new LinkedHashMap<>();
            first.forEach((k, v) -> out.put(String.valueOf(k), v));
            return out;
        }
        Object single = vcd.getPayload().get("noteCadrage");
        if (single instanceof Map<?, ?> noteMap) {
            Map<String, Object> out = new LinkedHashMap<>();
            noteMap.forEach((k, v) -> out.put(String.valueOf(k), v));
            return out;
        }
        return Map.of();
    }

    private static boolean noteHasObjectifs(Map<String, Object> note) {
        if (note == null || note.isEmpty()) {
            return false;
        }
        for (String k : OBJECTIFS_KEYS) {
            if (note.get(k) != null && !String.valueOf(note.get(k)).isBlank()) {
                return true;
            }
        }
        return false;
    }

    private static boolean contenuHasValue(Object raw) {
        if (!(raw instanceof Map<?, ?> map) || map.isEmpty()) {
            return false;
        }
        for (Object v : map.values()) {
            if (v != null && !String.valueOf(v).isBlank()) {
                return true;
            }
        }
        return false;
    }

    private static boolean listHasRows(Object raw) {
        return raw instanceof List<?> list && !list.isEmpty();
    }
}

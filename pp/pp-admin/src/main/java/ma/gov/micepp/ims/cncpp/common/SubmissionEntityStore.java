package ma.gov.micepp.ims.cncpp.common;

import jakarta.persistence.EntityManager;
import java.util.Optional;
import ma.gov.micepp.ims.admin.repository.ChecklistAdoptionSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.EvaluationNoteSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.FormalisationSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.InterdependanceSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.PartiePrenanteSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.ProblematiqueSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.RisqueSubmissionRepository;
import ma.gov.micepp.ims.admin.repository.ValidationCadrageSubmissionRepository;
import ma.gov.micepp.ims.domain.entity.ChecklistAdoptionSubmission;
import ma.gov.micepp.ims.domain.entity.CncppSubmission;
import ma.gov.micepp.ims.domain.entity.EvaluationNoteSubmission;
import ma.gov.micepp.ims.domain.entity.FormalisationSubmission;
import ma.gov.micepp.ims.domain.entity.InterdependanceSubmission;
import ma.gov.micepp.ims.domain.entity.PartiePrenanteSubmission;
import ma.gov.micepp.ims.domain.entity.ProblematiqueSubmission;
import ma.gov.micepp.ims.domain.entity.RisqueSubmission;
import ma.gov.micepp.ims.domain.entity.ValidationCadrageSubmission;
import org.springframework.stereotype.Component;

@Component
public class SubmissionEntityStore {

    private final InterdependanceSubmissionRepository interdependanceRepository;
    private final PartiePrenanteSubmissionRepository partiePrenanteRepository;
    private final RisqueSubmissionRepository risqueRepository;
    private final ValidationCadrageSubmissionRepository validationCadrageRepository;
    private final ProblematiqueSubmissionRepository problematiqueRepository;
    private final EvaluationNoteSubmissionRepository evaluationNoteRepository;
    private final FormalisationSubmissionRepository formalisationRepository;
    private final ChecklistAdoptionSubmissionRepository checklistRepository;
    private final EntityManager entityManager;

    public SubmissionEntityStore(
            InterdependanceSubmissionRepository interdependanceRepository,
            PartiePrenanteSubmissionRepository partiePrenanteRepository,
            RisqueSubmissionRepository risqueRepository,
            ValidationCadrageSubmissionRepository validationCadrageRepository,
            ProblematiqueSubmissionRepository problematiqueRepository,
            EvaluationNoteSubmissionRepository evaluationNoteRepository,
            FormalisationSubmissionRepository formalisationRepository,
            ChecklistAdoptionSubmissionRepository checklistRepository,
            EntityManager entityManager) {
        this.interdependanceRepository = interdependanceRepository;
        this.partiePrenanteRepository = partiePrenanteRepository;
        this.risqueRepository = risqueRepository;
        this.validationCadrageRepository = validationCadrageRepository;
        this.problematiqueRepository = problematiqueRepository;
        this.evaluationNoteRepository = evaluationNoteRepository;
        this.formalisationRepository = formalisationRepository;
        this.checklistRepository = checklistRepository;
        this.entityManager = entityManager;
    }

    public Optional<CncppSubmissionView> find(ActivityType type, int id) {
        return switch (type) {
            case INTERDEPENDANCES -> interdependanceRepository.findById(id).map(s -> s);
            case PARTIES_PRENANTES -> partiePrenanteRepository.findById(id).map(s -> s);
            case RISQUES -> risqueRepository.findById(id).map(s -> s);
            case VALIDATION_CADRAGE -> validationCadrageRepository.findById(id).map(s -> s);
            case PROBLEMATIQUES -> problematiqueRepository.findById(id).map(s -> s);
            case EVALUATION_NOTE -> evaluationNoteRepository.findById(id).map(s -> s);
            case FORMALISATION_EX_ANTE -> formalisationRepository.findById(id).map(s -> s);
            case CHECKLIST_ADOPTION -> checklistRepository.findById(id).map(s -> s);
        };
    }

    public CncppSubmissionView fetchWithPolitique(ActivityType type, int id) {
        try {
            return entityManager.createQuery(
                            "SELECT s FROM "
                                    + entityClassName(type)
                                    + " s LEFT JOIN FETCH s.refPolitiquePublique WHERE s.id = :id",
                            submissionClass(type))
                    .setParameter("id", id)
                    .getSingleResult();
        } catch (Exception ex) {
            return find(type, id).orElse(null);
        }
    }

    public CncppSubmission save(ActivityType type, CncppSubmission entity) {
        return switch (type) {
            case INTERDEPENDANCES -> interdependanceRepository.save((InterdependanceSubmission) entity);
            case PARTIES_PRENANTES -> partiePrenanteRepository.save((PartiePrenanteSubmission) entity);
            case RISQUES -> risqueRepository.save((RisqueSubmission) entity);
            case VALIDATION_CADRAGE -> validationCadrageRepository.save((ValidationCadrageSubmission) entity);
            case PROBLEMATIQUES -> problematiqueRepository.save((ProblematiqueSubmission) entity);
            case EVALUATION_NOTE -> evaluationNoteRepository.save((EvaluationNoteSubmission) entity);
            case FORMALISATION_EX_ANTE -> formalisationRepository.save((FormalisationSubmission) entity);
            case CHECKLIST_ADOPTION -> checklistRepository.save((ChecklistAdoptionSubmission) entity);
        };
    }

    public CncppSubmission newEntity(ActivityType type) {
        return switch (type) {
            case INTERDEPENDANCES -> new InterdependanceSubmission();
            case PARTIES_PRENANTES -> new PartiePrenanteSubmission();
            case RISQUES -> new RisqueSubmission();
            case VALIDATION_CADRAGE -> new ValidationCadrageSubmission();
            case PROBLEMATIQUES -> new ProblematiqueSubmission();
            case EVALUATION_NOTE -> new EvaluationNoteSubmission();
            case FORMALISATION_EX_ANTE -> new FormalisationSubmission();
            case CHECKLIST_ADOPTION -> new ChecklistAdoptionSubmission();
        };
    }

    private Class<? extends CncppSubmission> submissionClass(ActivityType type) {
        return switch (type) {
            case INTERDEPENDANCES -> InterdependanceSubmission.class;
            case PARTIES_PRENANTES -> PartiePrenanteSubmission.class;
            case RISQUES -> RisqueSubmission.class;
            case VALIDATION_CADRAGE -> ValidationCadrageSubmission.class;
            case PROBLEMATIQUES -> ProblematiqueSubmission.class;
            case EVALUATION_NOTE -> EvaluationNoteSubmission.class;
            case FORMALISATION_EX_ANTE -> FormalisationSubmission.class;
            case CHECKLIST_ADOPTION -> ChecklistAdoptionSubmission.class;
        };
    }

    private String entityClassName(ActivityType type) {
        return submissionClass(type).getSimpleName();
    }
}

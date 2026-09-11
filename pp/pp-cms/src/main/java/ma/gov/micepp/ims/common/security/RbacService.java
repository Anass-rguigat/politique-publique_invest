package ma.gov.micepp.ims.common.security;

import java.util.List;
import java.util.Set;
import ma.gov.micepp.ims.cncpp.common.CncppSubmissionView;
import ma.gov.micepp.ims.common.exception.ForbiddenException;
import ma.gov.micepp.ims.common.exception.NotFoundException;
import ma.gov.micepp.ims.domain.constants.ObsIndicatorStatus;
import ma.gov.micepp.ims.domain.entity.Department;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsDomain;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsMinistry;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicy;
import ma.gov.micepp.ims.domain.entity.PolitiquePublique;
import ma.gov.micepp.ims.common.enums.RoleName;
import ma.gov.micepp.ims.domain.entity.User;
import ma.gov.micepp.ims.department.repository.DepartmentRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsDomainRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsMinistryRepository;
import ma.gov.micepp.ims.observatoire.repository.ObsPolicyRepository;
import ma.gov.micepp.ims.admin.repository.PolitiquePubliqueRepository;
import ma.gov.micepp.ims.user.repository.UserRepository;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

@Service("rbacService")
public class RbacService {

    private static final Set<String> PUBLISHABLE_STATUSES = Set.of("validated", "published");
    private static final Set<String> PUBLISHABLE_ACTIVITIES = Set.of(
            "phase1:interdependances", "phase1:parties-prenantes", "phase1:risques");

    private final UserRepository userRepository;
    private final PolitiquePubliqueRepository politiquePubliqueRepository;
    private final DepartmentRepository departmentRepository;
    private final ObsPolicyRepository obsPolicyRepository;
    private final ObsMinistryRepository obsMinistryRepository;
    private final ObsDomainRepository obsDomainRepository;

    public RbacService(
            UserRepository userRepository,
            PolitiquePubliqueRepository politiquePubliqueRepository,
            DepartmentRepository departmentRepository,
            ObsPolicyRepository obsPolicyRepository,
            ObsMinistryRepository obsMinistryRepository,
            ObsDomainRepository obsDomainRepository) {
        this.userRepository = userRepository;
        this.politiquePubliqueRepository = politiquePubliqueRepository;
        this.departmentRepository = departmentRepository;
        this.obsPolicyRepository = obsPolicyRepository;
        this.obsMinistryRepository = obsMinistryRepository;
        this.obsDomainRepository = obsDomainRepository;
    }

    public void forbidden(String message) {
        throw new ForbiddenException(message == null ? "Accès refusé" : message);
    }

    public String actorRoleName(User user) {
        return user.getRole() == null ? null : user.getRole().getName();
    }

    public boolean isAdmin(User user) {
        return RoleName.ADMIN.name().equals(actorRoleName(user));
    }

    public boolean isCreator(User user) {
        return RoleName.CREATOR.name().equals(actorRoleName(user));
    }

    public boolean isValidator(User user) {
        return RoleName.VALIDATOR.name().equals(actorRoleName(user));
    }

    public boolean canReceiveNotifications(User user) {
        String role = actorRoleName(user);
        return role != null
                && (RoleName.ADMIN.name().equals(role)
                        || RoleName.VALIDATOR.name().equals(role)
                        || RoleName.CREATOR.name().equals(role));
    }

    public List<Integer> creatorUserIdsInDepartment(Integer departmentId) {
        return userRepository.findCreatorIdsByDepartment(departmentId);
    }

    private boolean authorIsDeptCreator(User author, Integer departmentId) {
        if (author == null || author.getRole() == null) {
            return false;
        }
        return RoleName.CREATOR.name().equals(author.getRole().getName())
                && departmentId.equals(author.getDepartmentId());
    }

    public Specification<PolitiquePublique> politiqueListScope(User user) {
        if (isAdmin(user)) {
            return (root, query, cb) -> cb.conjunction();
        }
        if (isCreator(user)) {
            return (root, query, cb) -> cb.and(
                    cb.equal(root.get("departmentId"), user.getDepartmentId()),
                    cb.equal(root.get("createdByUserId"), user.getId()));
        }
        if (isValidator(user)) {
            List<Integer> creatorIds = creatorUserIdsInDepartment(user.getDepartmentId());
            if (creatorIds.isEmpty()) {
                return (root, query, cb) -> cb.disjunction();
            }
            return (root, query, cb) -> cb.and(
                    cb.equal(root.get("departmentId"), user.getDepartmentId()),
                    root.get("createdByUserId").in(creatorIds));
        }
        return (root, query, cb) -> cb.disjunction();
    }

    public boolean canReadPolitique(User user, PolitiquePublique pol) {
        if (isAdmin(user)) {
            return true;
        }
        if (!user.getDepartmentId().equals(pol.getDepartmentId())) {
            return false;
        }
        if (isCreator(user)) {
            return pol.getCreatedByUserId().equals(user.getId());
        }
        if (isValidator(user)) {
            User author = userRepository.findById(pol.getCreatedByUserId()).orElse(null);
            return authorIsDeptCreator(author, user.getDepartmentId());
        }
        return false;
    }

    public boolean canWritePolitique(User user, PolitiquePublique pol) {
        if (isAdmin(user)) {
            return true;
        }
        return isCreator(user)
                && pol.getDepartmentId().equals(user.getDepartmentId())
                && pol.getCreatedByUserId().equals(user.getId());
    }

    public boolean canViewArchiveList(User user) {
        return isAdmin(user);
    }

    public boolean canRestorePolitique(User user, PolitiquePublique pol) {
        return canReadPolitique(user, pol) && canViewArchiveList(user);
    }

    public boolean canCreatePolitique(User user) {
        return isAdmin(user) || isCreator(user);
    }

    public PolitiquePublique politiqueForActor(User user, Integer politiqueId, boolean includeDeleted) {
        PolitiquePublique pol = politiquePubliqueRepository.findById(politiqueId).orElse(null);
        if (pol == null) {
            return null;
        }
        if (!includeDeleted && pol.getDeletedAt() != null) {
            return null;
        }
        return canReadPolitique(user, pol) ? pol : null;
    }

    public void assertPolitiqueLinkAllowed(User user, Integer politiqueId) {
        if (politiqueId == null) {
            return;
        }
        if (isAdmin(user)) {
            return;
        }
        PolitiquePublique pol = politiquePubliqueRepository.findById(politiqueId).orElse(null);
        if (pol == null) {
            throw new NotFoundException("Politique introuvable");
        }
        if (isCreator(user) && !canWritePolitique(user, pol)) {
            forbidden("Vous ne pouvez lier une saisie qu'à vos politiques publiques.");
        }
        if (isValidator(user)) {
            forbidden("Les validateurs ne peuvent pas créer ou modifier des saisies.");
        }
    }

    public boolean canReadSubmission(User user, CncppSubmissionView submission) {
        return canReadSubmission(user, toSubmissionAccess(submission));
    }

    public boolean canWriteSubmission(User user, CncppSubmissionView submission) {
        return canWriteSubmission(user, toSubmissionAccess(submission));
    }

    public boolean canDecideSubmission(User user, CncppSubmissionView submission) {
        return canDecideSubmission(user, toSubmissionAccess(submission));
    }

    public boolean canPublishCncppSubmission(User user, CncppSubmissionView submission, String activityType) {
        return canPublishCncppSubmission(user, toSubmissionAccess(submission), activityType);
    }

    public boolean canRestoreSubmission(User user, CncppSubmissionView submission) {
        return canRestoreSubmission(user, toSubmissionAccess(submission));
    }

    private SubmissionAccess toSubmissionAccess(CncppSubmissionView submission) {
        return new SubmissionAccess(
                submission.getUserId(),
                submission.getDepartmentId(),
                submission.getStatus(),
                submission.getPolitiquePubliqueId());
    }

    public boolean canReadSubmission(User user, SubmissionAccess submission) {
        if (isAdmin(user)) {
            return true;
        }
        if (isCreator(user)) {
            return submission.userId().equals(user.getId());
        }
        if (isValidator(user)) {
            User author = userRepository.findById(submission.userId()).orElse(null);
            return submission.departmentId().equals(user.getDepartmentId())
                    && authorIsDeptCreator(author, user.getDepartmentId());
        }
        return false;
    }

    public boolean canWriteSubmission(User user, SubmissionAccess submission) {
        if ("published".equals(submission.status())) {
            return false;
        }
        if (isAdmin(user)) {
            return true;
        }
        if (!isCreator(user) || !submission.userId().equals(user.getId())) {
            return false;
        }
        if (!creatorMayWriteStatus(submission.status())) {
            return false;
        }
        if (submission.politiquePubliqueId() == null) {
            return true;
        }
        PolitiquePublique pol =
                politiquePubliqueRepository.findById(submission.politiquePubliqueId()).orElse(null);
        return pol != null && canWritePolitique(user, pol);
    }

    public boolean canDeleteSubmission(User user) {
        return isAdmin(user);
    }

    public boolean canRestoreSubmission(User user, SubmissionAccess submission) {
        return canReadSubmission(user, submission) && canViewArchiveList(user);
    }

    public boolean canCreateSubmission(User user) {
        return isAdmin(user) || isCreator(user);
    }

    public boolean canDecideSubmission(User user, SubmissionAccess submission) {
        if (!canReadSubmission(user, submission)) {
            return false;
        }
        if (!"in_review".equals(submission.status())) {
            return false;
        }
        return isAdmin(user) || isValidator(user);
    }

    public boolean canPublishCncppSubmission(User user, SubmissionAccess submission, String activityType) {
        if (!isAdmin(user) || !PUBLISHABLE_ACTIVITIES.contains(activityType)) {
            return false;
        }
        if (!canReadSubmission(user, submission)) {
            return false;
        }
        return PUBLISHABLE_STATUSES.contains(submission.status());
    }

    public boolean canReadObsIndicator(User user, ObsPolicy policy) {
        if (isAdmin(user)) {
            return true;
        }
        if (isCreator(user)) {
            return policy.getCreatedByUserId() != null && policy.getCreatedByUserId().equals(user.getId());
        }
        if (isValidator(user)) {
            User author = policy.getCreatedByUserId() == null
                    ? null
                    : userRepository.findById(policy.getCreatedByUserId()).orElse(null);
            return policy.getDepartmentId() != null
                    && policy.getDepartmentId().equals(user.getDepartmentId())
                    && authorIsDeptCreator(author, user.getDepartmentId());
        }
        return false;
    }

    public boolean canWriteObsIndicator(User user, ObsPolicy policy) {
        // Contenu modifiable uniquement en brouillon / rejeté (crayon liste + page édition).
        // En validation : lecture seule ; le validateur décide ; l’admin publie après acceptation.
        String status = policy.getWorkflowStatus();
        boolean editable =
                ObsIndicatorStatus.DRAFT.equals(status) || ObsIndicatorStatus.REJECTED.equals(status);
        if (!editable) {
            return false;
        }
        if (isAdmin(user)) {
            return true;
        }
        return isCreator(user)
                && policy.getCreatedByUserId() != null
                && policy.getCreatedByUserId().equals(user.getId());
    }

    public boolean canDeleteObsIndicator(User user) {
        return isAdmin(user);
    }

    public boolean canCreateObsIndicator(User user) {
        return isAdmin(user) || isCreator(user);
    }

    public boolean canDecideObsIndicator(User user, ObsPolicy policy) {
        if (!canReadObsIndicator(user, policy)) {
            return false;
        }
        if (!ObsIndicatorStatus.IN_REVIEW.equals(policy.getWorkflowStatus())) {
            return false;
        }
        return isAdmin(user) || isValidator(user);
    }

    public boolean canPublishObsIndicator(User user, ObsPolicy policy) {
        if (!(isAdmin(user) && canReadObsIndicator(user, policy))) {
            return false;
        }
        String status = policy.getWorkflowStatus();
        return ObsIndicatorStatus.VALIDATED.equals(status)
                || ObsIndicatorStatus.PUBLISHED.equals(status);
    }

    public ObsPolicy obsIndicatorForActor(User user, Integer policyId) {
        ObsPolicy policy = obsPolicyRepository.findById(policyId).orElse(null);
        if (policy == null) {
            return null;
        }
        return canReadObsIndicator(user, policy) ? policy : null;
    }

    public Specification<ObsDomain> obsDomainListScope(User user) {
        if (user == null) {
            return (root, query, cb) -> cb.disjunction();
        }
        if (isAdmin(user)) {
            return (root, query, cb) -> cb.conjunction();
        }
        if (user.getDepartmentId() == null) {
            return (root, query, cb) -> cb.disjunction();
        }
        return (root, query, cb) -> cb.equal(root.get("departmentId"), user.getDepartmentId());
    }

    public Specification<ObsPolicy> obsIndicatorListScope(User user) {
        if (isAdmin(user)) {
            return (root, query, cb) -> cb.conjunction();
        }
        if (isCreator(user)) {
            return (root, query, cb) -> cb.equal(root.get("createdByUserId"), user.getId());
        }
        if (isValidator(user)) {
            List<Integer> creatorIds = creatorUserIdsInDepartment(user.getDepartmentId());
            if (creatorIds.isEmpty()) {
                return (root, query, cb) -> cb.disjunction();
            }
            return (root, query, cb) -> cb.and(
                    cb.equal(root.get("departmentId"), user.getDepartmentId()),
                    root.get("createdByUserId").in(creatorIds));
        }
        return (root, query, cb) -> cb.disjunction();
    }

    public boolean canCreateObsDomain(User user) {
        if (user == null) {
            return false;
        }
        if (isAdmin(user)) {
            return true;
        }
        if (user.getDepartmentId() == null) {
            return false;
        }
        return isCreator(user) || isValidator(user);
    }

    public boolean canWriteObsDomain(User user, ObsDomain domain) {
        if (user == null || domain == null) {
            return false;
        }
        if (isAdmin(user)) {
            return true;
        }
        if (user.getDepartmentId() == null || domain.getDepartmentId() == null) {
            return false;
        }
        if (!(isCreator(user) || isValidator(user))) {
            return false;
        }
        return domain.getDepartmentId().equals(user.getDepartmentId());
    }

    public boolean canDeleteObsDomain(User user, ObsDomain domain) {
        return canWriteObsDomain(user, domain);
    }

    public ObsMinistry resolveObsMinistryForUser(User user) {
        if (user == null || user.getDepartmentId() == null) {
            return null;
        }
        Department dept = departmentRepository.findById(user.getDepartmentId()).orElse(null);
        if (dept == null) {
            return null;
        }
        String abbr = dept.getAbbr() == null ? "" : dept.getAbbr().strip();
        String name = dept.getName() == null ? "" : dept.getName().strip();
        if (!abbr.isEmpty()) {
            ObsMinistry ministry = obsMinistryRepository.findFirstByAbbrIgnoreCase(abbr).orElse(null);
            if (ministry != null) {
                return ministry;
            }
        }
        if (!name.isEmpty()) {
            ObsMinistry ministry = obsMinistryRepository.findFirstByLabelIgnoreCase(name).orElse(null);
            if (ministry != null) {
                return ministry;
            }
            return obsMinistryRepository.findFirstByLabelContainingIgnoreCaseOrderByIdAsc(name).orElse(null);
        }
        return null;
    }

    private boolean creatorMayWriteStatus(String status) {
        return status == null
                || status.isBlank()
                || Set.of("draft", "rejected", "in_review").contains(status);
    }

    public record SubmissionAccess(
            Integer userId, Integer departmentId, String status, Integer politiquePubliqueId) {
    }
}

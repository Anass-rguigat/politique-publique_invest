package ma.gov.micepp.ims.observatoire.service;

import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicy;

public interface ObsAffiliationService {

    Map<String, Object> affiliationsPayload(ObsPolicy policy);

    List<Integer> normalizeIdList(Object raw);

    void validateAffiliationIds(List<Integer> domainIds, List<Integer> ministryIds);

    Map<String, Object> primaryAffiliationFields(List<Integer> domainIds, List<Integer> ministryIds);

    void syncPolicyAffiliations(ObsPolicy policy, List<Integer> domainIds, List<Integer> ministryIds);

    /** Crée le ministère portail à partir du département s'il n'existe pas encore. */
    Integer ensureMinistryFromDepartment(ma.gov.micepp.ims.domain.entity.Department department);

    /** Recrée les liens domaine/ministère pour le portail public. */
    void ensurePublicAffiliations(ObsPolicy policy);
}

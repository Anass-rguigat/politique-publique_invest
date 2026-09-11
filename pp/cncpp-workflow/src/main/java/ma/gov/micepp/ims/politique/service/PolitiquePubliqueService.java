package ma.gov.micepp.ims.politique.service;

import java.util.Map;
import ma.gov.micepp.ims.politique.dto.PolitiqueEnsureRequest;
import ma.gov.micepp.ims.politique.dto.PolitiquePatchRequest;
import ma.gov.micepp.ims.politique.dto.ValidatePolicyMetaRequest;

public interface PolitiquePubliqueService {

    Map<String, Object> list(boolean archived);

    Map<String, Object> getById(int politiqueId, boolean archivedOk);

    Map<String, Object> archiveEligibility(int politiqueId);

    Map<String, Object> patch(int politiqueId, PolitiquePatchRequest request);

    Map<String, Object> delete(int politiqueId);

    Map<String, Object> restore(int politiqueId);

    Map<String, Object> validatePolicyMeta(ValidatePolicyMetaRequest request);

    Map<String, Object> ensure(PolitiqueEnsureRequest request);

    Map<String, Object> cadrageContext(int politiqueId);
}

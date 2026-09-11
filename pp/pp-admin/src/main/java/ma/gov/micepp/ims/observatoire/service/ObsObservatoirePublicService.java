package ma.gov.micepp.ims.observatoire.service;

import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicy;
import org.springframework.core.io.Resource;

public interface ObsObservatoirePublicService {
    Map<String, Object> buildNavigation();
    Map<String, Object> buildPortalStats();
    Map<String, Object> buildPortalDomains();
    Map<String, Object> buildPortalPoliciesPreview();
    Map<String, Object> listPublicNews();
    List<Map<String, Object>> listReferenceYears();
    List<Map<String, Object>> listRegions();
    Map<String, Object> getPublicPolicyBundle(String slug, Integer year);
    Map<String, Object> buildCartographyPayload();
    Map<String, Object> buildInterdependenceNavigation();
    Map<String, Object> buildInterdependenceMatrix(String policyKey);
    Map<String, Object> buildStakeholderNavigation();
    Map<String, Object> buildStakeholderMatrix(String policyKey);
    Map<String, Object> buildRiskNavigation();
    Map<String, Object> buildRiskMatrix(String policyKey);
    Map<String, Object> getAllPageContent();
    Map<String, Object> getPageContent(String pageKey);
    Resource resolvePortalAsset(String path);
    Resource resolveNewsImage(Integer itemId);
    Resource resolveNewsDocument(Integer itemId);
    Resource resolvePolicyDocumentFile(Integer documentId);

    Map<String, Object> assemblePreviewBundle(ObsPolicy policy, Integer year);
}

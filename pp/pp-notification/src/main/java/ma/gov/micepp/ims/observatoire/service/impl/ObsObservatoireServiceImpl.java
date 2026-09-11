package ma.gov.micepp.ims.observatoire.service.impl;

import ma.gov.micepp.ims.observatoire.service.ObsObservatoireAdminService;
import ma.gov.micepp.ims.observatoire.service.ObsObservatoirePublicService;
import ma.gov.micepp.ims.observatoire.service.ObsObservatoireService;
import org.springframework.stereotype.Service;

@Service
public class ObsObservatoireServiceImpl implements ObsObservatoireService {

    private final ObsObservatoirePublicService publicService;
    private final ObsObservatoireAdminService adminService;

    public ObsObservatoireServiceImpl(
            ObsObservatoirePublicService publicService, ObsObservatoireAdminService adminService) {
        this.publicService = publicService;
        this.adminService = adminService;
    }

    @Override
    public java.util.Map<String, Object> buildNavigation() {
        return publicService.buildNavigation();
    }

    @Override
    public java.util.Map<String, Object> buildPortalStats() {
        return publicService.buildPortalStats();
    }

    @Override
    public java.util.Map<String, Object> buildPortalDomains() {
        return publicService.buildPortalDomains();
    }

    @Override
    public java.util.Map<String, Object> buildPortalPoliciesPreview() {
        return publicService.buildPortalPoliciesPreview();
    }

    @Override
    public java.util.Map<String, Object> listPublicNews() {
        return publicService.listPublicNews();
    }

    @Override
    public java.util.List<java.util.Map<String, Object>> listReferenceYears() {
        return publicService.listReferenceYears();
    }

    @Override
    public java.util.List<java.util.Map<String, Object>> listRegions() {
        return publicService.listRegions();
    }

    @Override
    public java.util.Map<String, Object> getPublicPolicyBundle(String slug, Integer year) {
        return publicService.getPublicPolicyBundle(slug, year);
    }

    @Override
    public java.util.Map<String, Object> buildCartographyPayload() {
        return publicService.buildCartographyPayload();
    }

    @Override
    public java.util.Map<String, Object> buildInterdependenceNavigation() {
        return publicService.buildInterdependenceNavigation();
    }

    @Override
    public java.util.Map<String, Object> buildInterdependenceMatrix(String policyKey) {
        return publicService.buildInterdependenceMatrix(policyKey);
    }

    @Override
    public java.util.Map<String, Object> buildStakeholderNavigation() {
        return publicService.buildStakeholderNavigation();
    }

    @Override
    public java.util.Map<String, Object> buildStakeholderMatrix(String policyKey) {
        return publicService.buildStakeholderMatrix(policyKey);
    }

    @Override
    public java.util.Map<String, Object> buildRiskNavigation() {
        return publicService.buildRiskNavigation();
    }

    @Override
    public java.util.Map<String, Object> buildRiskMatrix(String policyKey) {
        return publicService.buildRiskMatrix(policyKey);
    }

    @Override
    public java.util.Map<String, Object> getAllPageContent() {
        return publicService.getAllPageContent();
    }

    @Override
    public java.util.Map<String, Object> getPageContent(String pageKey) {
        return publicService.getPageContent(pageKey);
    }

    @Override
    public org.springframework.core.io.Resource resolvePortalAsset(String path) {
        return publicService.resolvePortalAsset(path);
    }

    @Override
    public org.springframework.core.io.Resource resolveNewsImage(Integer itemId) {
        return publicService.resolveNewsImage(itemId);
    }

    @Override
    public org.springframework.core.io.Resource resolveNewsDocument(Integer itemId) {
        return publicService.resolveNewsDocument(itemId);
    }

    @Override
    public org.springframework.core.io.Resource resolvePolicyDocumentFile(Integer documentId) {
        return publicService.resolvePolicyDocumentFile(documentId);
    }

    @Override
    public java.util.Map<String, Object> seedPlatformDemo(ma.gov.micepp.ims.domain.entity.User actor) {
        return adminService.seedPlatformDemo(actor);
    }

    @Override
    public java.util.List<java.util.Map<String, Object>> listAdminDomains(ma.gov.micepp.ims.domain.entity.User actor) {
        return adminService.listAdminDomains(actor);
    }

    @Override
    public java.util.Map<String, Object> createDomain(ma.gov.micepp.ims.domain.entity.User actor, java.util.Map<String, Object> data) {
        return adminService.createDomain(actor, data);
    }

    @Override
    public java.util.Map<String, Object> getDomain(ma.gov.micepp.ims.domain.entity.User actor, Integer domainId) {
        return adminService.getDomain(actor, domainId);
    }

    @Override
    public java.util.Map<String, Object> updateDomain(ma.gov.micepp.ims.domain.entity.User actor, Integer domainId, java.util.Map<String, Object> data) {
        return adminService.updateDomain(actor, domainId, data);
    }

    @Override
    public java.util.Map<String, Object> deleteDomain(ma.gov.micepp.ims.domain.entity.User actor, Integer domainId) {
        return adminService.deleteDomain(actor, domainId);
    }

    @Override
    public java.util.List<java.util.Map<String, Object>> listMinistries() {
        return adminService.listMinistries();
    }

    @Override
    public java.util.Map<String, Object> ministryForActor(ma.gov.micepp.ims.domain.entity.User actor) {
        return adminService.ministryForActor(actor);
    }

    @Override
    public java.util.Map<String, Object> createMinistry(ma.gov.micepp.ims.domain.entity.User actor, java.util.Map<String, Object> data) {
        return adminService.createMinistry(actor, data);
    }

    @Override
    public java.util.Map<String, Object> getMinistry(Integer ministryId) {
        return adminService.getMinistry(ministryId);
    }

    @Override
    public java.util.Map<String, Object> updateMinistry(ma.gov.micepp.ims.domain.entity.User actor, Integer ministryId, java.util.Map<String, Object> data) {
        return adminService.updateMinistry(actor, ministryId, data);
    }

    @Override
    public java.util.Map<String, Object> deleteMinistry(ma.gov.micepp.ims.domain.entity.User actor, Integer ministryId) {
        return adminService.deleteMinistry(actor, ministryId);
    }

    @Override
    public java.util.List<java.util.Map<String, Object>> listPolicies(ma.gov.micepp.ims.domain.entity.User actor, Integer domainId, Integer ministryId) {
        return adminService.listPolicies(actor, domainId, ministryId);
    }

    @Override
    public java.util.Map<String, Object> getPolicy(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId, Integer regionalYearId) {
        return adminService.getPolicy(actor, policyId, regionalYearId);
    }

    @Override
    public java.util.Map<String, Object> previewPolicy(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId, Integer year) {
        return adminService.previewPolicy(actor, policyId, year);
    }

    @Override
    public java.util.Map<String, Object> policyHistory(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId) {
        return adminService.policyHistory(actor, policyId);
    }

    @Override
    public java.util.Map<String, Object> createPolicy(ma.gov.micepp.ims.domain.entity.User actor, java.util.Map<String, Object> data) {
        return adminService.createPolicy(actor, data);
    }

    @Override
    public java.util.Map<String, Object> savePolicyContent(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId, java.util.Map<String, Object> data) {
        return adminService.savePolicyContent(actor, policyId, data);
    }

    @Override
    public java.util.Map<String, Object> uploadPolicyDocument(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId, org.springframework.web.multipart.MultipartFile file) {
        return adminService.uploadPolicyDocument(actor, policyId, file);
    }

    @Override
    public java.util.Map<String, Object> acknowledgeRejection(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId) {
        return adminService.acknowledgeRejection(actor, policyId);
    }

    @Override
    public java.util.Map<String, Object> submitPolicy(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId) {
        return adminService.submitPolicy(actor, policyId);
    }

    @Override
    public java.util.Map<String, Object> decidePolicy(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId, java.util.Map<String, Object> data) {
        return adminService.decidePolicy(actor, policyId, data);
    }

    @Override
    public java.util.Map<String, Object> publishPolicy(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId, java.util.Map<String, Object> data) {
        return adminService.publishPolicy(actor, policyId, data);
    }

    @Override
    public java.util.Map<String, Object> patchPolicy(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId, java.util.Map<String, Object> data) {
        return adminService.patchPolicy(actor, policyId, data);
    }

    @Override
    public java.util.Map<String, Object> deletePolicy(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId) {
        return adminService.deletePolicy(actor, policyId);
    }

    @Override
    public java.util.Map<String, Object> listAvailablePolitiques(ma.gov.micepp.ims.domain.entity.User actor, Integer excludePolicyId) {
        return adminService.listAvailablePolitiques(actor, excludePolicyId);
    }

    @Override
    public java.util.List<java.util.Map<String, Object>> listAdminReferenceYears() {
        return adminService.listAdminReferenceYears();
    }

    @Override
    public java.util.Map<String, Object> getReferenceYear(Integer yearId) {
        return adminService.getReferenceYear(yearId);
    }

    @Override
    public java.util.Map<String, Object> createReferenceYear(ma.gov.micepp.ims.domain.entity.User actor, java.util.Map<String, Object> data) {
        return adminService.createReferenceYear(actor, data);
    }

    @Override
    public java.util.Map<String, Object> updateReferenceYear(ma.gov.micepp.ims.domain.entity.User actor, Integer yearId, java.util.Map<String, Object> data) {
        return adminService.updateReferenceYear(actor, yearId, data);
    }

    @Override
    public java.util.Map<String, Object> deleteReferenceYear(ma.gov.micepp.ims.domain.entity.User actor, Integer yearId) {
        return adminService.deleteReferenceYear(actor, yearId);
    }

    @Override
    public java.util.List<java.util.Map<String, Object>> listPortalNewsAdmin() {
        return adminService.listPortalNewsAdmin();
    }

    @Override
    public java.util.Map<String, Object> getPortalNewsAdmin(Integer itemId) {
        return adminService.getPortalNewsAdmin(itemId);
    }

    @Override
    public java.util.Map<String, Object> createPortalNews(ma.gov.micepp.ims.domain.entity.User actor, java.util.Map<String, String> fields, org.springframework.web.multipart.MultipartFile image, org.springframework.web.multipart.MultipartFile document) {
        return adminService.createPortalNews(actor, fields, image, document);
    }

    @Override
    public java.util.Map<String, Object> updatePortalNews(ma.gov.micepp.ims.domain.entity.User actor, Integer itemId, java.util.Map<String, String> fields, org.springframework.web.multipart.MultipartFile image, org.springframework.web.multipart.MultipartFile document, boolean clearDocument) {
        return adminService.updatePortalNews(actor, itemId, fields, image, document, clearDocument);
    }

    @Override
    public java.util.Map<String, Object> deletePortalNews(ma.gov.micepp.ims.domain.entity.User actor, Integer itemId) {
        return adminService.deletePortalNews(actor, itemId);
    }

    @Override
    public java.util.List<java.util.Map<String, Object>> adminPageContentCatalog() {
        return adminService.adminPageContentCatalog();
    }

    @Override
    public java.util.Map<String, Object> adminPageContentGet(String pageKey) {
        return adminService.adminPageContentGet(pageKey);
    }

    @Override
    public java.util.Map<String, Object> adminPageContentPut(ma.gov.micepp.ims.domain.entity.User actor, String pageKey, java.util.Map<String, Object> payload) {
        return adminService.adminPageContentPut(actor, pageKey, payload);
    }

    @Override
    public java.util.Map<String, Object> adminPageContentUploadAsset(ma.gov.micepp.ims.domain.entity.User actor, String pageKey, String assetKey, org.springframework.web.multipart.MultipartFile file) {
        return adminService.adminPageContentUploadAsset(actor, pageKey, assetKey, file);
    }

    @Override
    public java.util.List<java.util.Map<String, Object>> listCartographyDomainsAdmin() {
        return adminService.listCartographyDomainsAdmin();
    }

    @Override
    public java.util.List<java.util.Map<String, Object>> listCartographyAvailableDomains() {
        return adminService.listCartographyAvailableDomains();
    }

    @Override
    public java.util.Map<String, Object> createCartographyDomain(ma.gov.micepp.ims.domain.entity.User actor, java.util.Map<String, Object> data) {
        return adminService.createCartographyDomain(actor, data);
    }

    @Override
    public java.util.Map<String, Object> getCartographyDomain(Integer domainId) {
        return adminService.getCartographyDomain(domainId);
    }

    @Override
    public java.util.Map<String, Object> updateCartographyDomain(ma.gov.micepp.ims.domain.entity.User actor, Integer domainId, java.util.Map<String, Object> data) {
        return adminService.updateCartographyDomain(actor, domainId, data);
    }

    @Override
    public java.util.Map<String, Object> deleteCartographyDomain(ma.gov.micepp.ims.domain.entity.User actor, Integer domainId) {
        return adminService.deleteCartographyDomain(actor, domainId);
    }

    @Override
    public java.util.List<java.util.Map<String, Object>> listInterdependencePoliciesAdmin() {
        return adminService.listInterdependencePoliciesAdmin();
    }

    @Override
    public java.util.List<java.util.Map<String, Object>> listInterdependenceAvailablePolicies(Integer domainId) {
        return adminService.listInterdependenceAvailablePolicies(domainId);
    }

    @Override
    public java.util.Map<String, Object> createInterdependencePolicy(ma.gov.micepp.ims.domain.entity.User actor, java.util.Map<String, Object> data) {
        return adminService.createInterdependencePolicy(actor, data);
    }

    @Override
    public java.util.Map<String, Object> getInterdependencePolicy(Integer policyId) {
        return adminService.getInterdependencePolicy(policyId);
    }

    @Override
    public java.util.Map<String, Object> updateInterdependencePolicy(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId, java.util.Map<String, Object> data) {
        return adminService.updateInterdependencePolicy(actor, policyId, data);
    }

    @Override
    public java.util.Map<String, Object> deleteInterdependencePolicy(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId) {
        return adminService.deleteInterdependencePolicy(actor, policyId);
    }

    @Override
    public java.util.List<java.util.Map<String, Object>> listStakeholderPoliciesAdmin() {
        return adminService.listStakeholderPoliciesAdmin();
    }

    @Override
    public java.util.List<java.util.Map<String, Object>> listStakeholderAvailablePolicies(Integer domainId) {
        return adminService.listStakeholderAvailablePolicies(domainId);
    }

    @Override
    public java.util.Map<String, Object> createStakeholderPolicy(ma.gov.micepp.ims.domain.entity.User actor, java.util.Map<String, Object> data) {
        return adminService.createStakeholderPolicy(actor, data);
    }

    @Override
    public java.util.Map<String, Object> getStakeholderPolicy(Integer policyId) {
        return adminService.getStakeholderPolicy(policyId);
    }

    @Override
    public java.util.Map<String, Object> updateStakeholderPolicy(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId, java.util.Map<String, Object> data) {
        return adminService.updateStakeholderPolicy(actor, policyId, data);
    }

    @Override
    public java.util.Map<String, Object> deleteStakeholderPolicy(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId) {
        return adminService.deleteStakeholderPolicy(actor, policyId);
    }

    @Override
    public java.util.List<java.util.Map<String, Object>> listRiskPoliciesAdmin() {
        return adminService.listRiskPoliciesAdmin();
    }

    @Override
    public java.util.List<java.util.Map<String, Object>> listRiskAvailablePolicies(Integer domainId) {
        return adminService.listRiskAvailablePolicies(domainId);
    }

    @Override
    public java.util.Map<String, Object> createRiskPolicy(ma.gov.micepp.ims.domain.entity.User actor, java.util.Map<String, Object> data) {
        return adminService.createRiskPolicy(actor, data);
    }

    @Override
    public java.util.Map<String, Object> getRiskPolicy(Integer policyId) {
        return adminService.getRiskPolicy(policyId);
    }

    @Override
    public java.util.Map<String, Object> updateRiskPolicy(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId, java.util.Map<String, Object> data) {
        return adminService.updateRiskPolicy(actor, policyId, data);
    }

    @Override
    public java.util.Map<String, Object> deleteRiskPolicy(ma.gov.micepp.ims.domain.entity.User actor, Integer policyId) {
        return adminService.deleteRiskPolicy(actor, policyId);
    }
}

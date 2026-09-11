package ma.gov.micepp.ims.politique.dto;

import java.util.Map;

public record PolitiqueEnsureRequest(Map<String, Object> policyMeta, Object domainId, Object domain_id) {}

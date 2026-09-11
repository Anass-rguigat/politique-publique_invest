package ma.gov.micepp.ims.politique.dto;

import java.util.Map;

public record ValidatePolicyMetaRequest(Map<String, Object> policyMeta, Object excludePolitiqueId) {}

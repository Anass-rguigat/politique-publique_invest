package ma.gov.micepp.ims.cncpp.phase1.dto;

import java.util.List;

public record Phase1DecisionRequest(
        String status, String rejection_reason, String reason, List<String> rejection_parts) {}

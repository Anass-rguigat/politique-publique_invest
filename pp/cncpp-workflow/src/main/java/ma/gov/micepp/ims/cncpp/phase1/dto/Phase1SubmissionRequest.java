package ma.gov.micepp.ims.cncpp.phase1.dto;

import java.util.List;
import java.util.Map;

public record Phase1SubmissionRequest(
        Integer politiquePubliqueId,
        List<Map<String, Object>> entries,
        List<Map<String, Object>> parties,
        List<Map<String, Object>> risques,
        List<Map<String, Object>> notesCadrage,
        Map<String, Object> noteCadrage,
        Map<String, Object> contenu,
        /** Sections VCD explicitement traitées après rejet : "champ" et/ou "gouvernance". */
        List<String> vcdAddressedSections) {}

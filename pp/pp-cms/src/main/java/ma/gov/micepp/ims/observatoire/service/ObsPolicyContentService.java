package ma.gov.micepp.ims.observatoire.service;

import java.util.List;
import java.util.Map;
import ma.gov.micepp.ims.observatoire.domain.entity.ObsPolicy;

/** Persist / serialize indicateur content (KPIs, charts, texts, documents, régional). */
public interface ObsPolicyContentService {

    void replaceContent(ObsPolicy policy, Map<String, Object> data);

    void enrichAdminDetail(ObsPolicy policy, Map<String, Object> detail);

    Map<String, Object> buildPreviewIndicator(ObsPolicy policy, Integer year);

    Map<String, Object> buildPreviewVisibility(Map<String, Object> indicator);

    List<Map<String, Object>> buildPreviewDocuments(ObsPolicy policy);

    Map<String, Object> buildRegionalWorkspace(ObsPolicy policy, Integer year);

    /** Flat snapshot of editable fields for audit diffs (label → value). */
    Map<String, String> contentFlatSnapshot(ObsPolicy policy);

    List<Map<String, String>> diffContentSnapshots(Map<String, String> before, Map<String, String> after);

    /** Diff only fields touched by the save payload (avoids false regional diffs). */
    List<Map<String, String>> diffContentSnapshotsForSave(
            Map<String, String> before, Map<String, String> after, Map<String, Object> savePayload);

    /** Years referenced by KPIs / default year for this indicator (for year picker). */
    List<Integer> collectUsedYears(ObsPolicy policy);

    boolean isBlankContentSnapshot(Map<String, String> snapshot);
}

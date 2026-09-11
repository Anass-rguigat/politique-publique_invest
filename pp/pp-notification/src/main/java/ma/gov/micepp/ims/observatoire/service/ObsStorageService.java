package ma.gov.micepp.ims.observatoire.service;

import java.nio.file.Path;
import java.util.Map;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

public interface ObsStorageService {
    Map<String, Object> savePolicyPdf(Integer policyId, MultipartFile file);
    Path resolveRelativePath(String relativeKey);
    Resource loadAsResource(String relativeKey);
    String mimeForPath(String path);
    Map<String, Object> savePortalNewsImage(Integer itemId, MultipartFile file);
    Map<String, Object> savePortalNewsDocument(Integer itemId, MultipartFile file);
    Map<String, Object> savePortalContentAsset(String pageKey, String assetKey, MultipartFile file);
    void deleteStoredFile(String relativeKey);
}

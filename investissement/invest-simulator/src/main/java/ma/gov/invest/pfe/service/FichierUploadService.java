package ma.gov.invest.pfe.service;

import java.util.Map;

import org.springframework.web.multipart.MultipartFile;

public interface FichierUploadService {

    Map<String, String> uploadImage(MultipartFile file);

    Map<String, String> uploadDocument(MultipartFile file);
}

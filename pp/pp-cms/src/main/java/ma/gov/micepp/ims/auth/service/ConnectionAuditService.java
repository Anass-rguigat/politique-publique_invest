package ma.gov.micepp.ims.auth.service;

import jakarta.servlet.http.HttpServletRequest;
import ma.gov.micepp.ims.auth.dto.ClientContextDto;

import java.util.Map;

public interface ConnectionAuditService {

    Map<String, Object> buildLoginAuditMeta(HttpServletRequest request, ClientContextDto clientContext);

    Map<String, Object> buildLightRequestMeta(HttpServletRequest request);

    Map<String, Object> geoForIp(String ip);
}

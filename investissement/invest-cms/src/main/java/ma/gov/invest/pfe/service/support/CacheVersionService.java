package ma.gov.invest.pfe.service.support;

import java.util.Map;

import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import ma.gov.invest.pfe.config.AppProperties;

@Service
@RequiredArgsConstructor
public class CacheVersionService {

    private final AppProperties appProperties;

    public Map<String, Object> config() {
        return Map.of("fileBaseUrl", "/api/portail/file");
    }

    public Map<String, Object> currentVersion() {
        return Map.of("version", appProperties.getPortail().getVersion());
    }

    public void bump() {
        appProperties.getPortail().setVersion(appProperties.getPortail().getVersion() + 1);
    }
}

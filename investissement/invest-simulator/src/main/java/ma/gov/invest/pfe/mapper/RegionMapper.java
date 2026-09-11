package ma.gov.invest.pfe.mapper;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.stereotype.Component;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;
import ma.gov.invest.pfe.entity.Region;

@Component
@RequiredArgsConstructor
public class RegionMapper {

    private final ReferentielMapper referentielMapper;
    private final ObjectMapper objectMapper;

    public Map<String, Object> toPortailDto(Region region) {
        Map<String, Object> map = new LinkedHashMap<>(referentielMapper.toOption(region.getId(), region.getName()));
        map.put("slug", text(region.getSlug()));
        map.put("shapeIso", text(region.getShapeIso()));
        if (region.getMapOrder() != null) {
            map.put("mapOrder", region.getMapOrder());
        }
        Object geometry = parseGeometry(region.getGeometryJson());
        if (geometry != null) {
            map.put("geometry", geometry);
        }
        return map;
    }

    private Object parseGeometry(String json) {
        if (json == null || json.isBlank()) {
            return null;
        }
        try {
            return objectMapper.readValue(json, new TypeReference<Map<String, Object>>() {});
        } catch (Exception ignored) {
            return null;
        }
    }

    private String text(String value) {
        return value != null ? value : "";
    }
}

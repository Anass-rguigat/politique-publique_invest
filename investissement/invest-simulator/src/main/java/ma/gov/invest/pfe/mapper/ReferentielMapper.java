package ma.gov.invest.pfe.mapper;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.stereotype.Component;

@Component
public class ReferentielMapper {

    public Map<String, Object> toOption(String id, String name) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", id);
        map.put("name", name != null ? name : "");
        return map;
    }
}

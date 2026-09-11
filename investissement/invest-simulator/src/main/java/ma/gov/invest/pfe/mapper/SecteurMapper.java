package ma.gov.invest.pfe.mapper;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;
import ma.gov.invest.pfe.entity.Secteur;

@Component
@RequiredArgsConstructor
public class SecteurMapper {

    private final ReferentielMapper referentielMapper;

    public Map<String, Object> toPortailDto(Secteur secteur) {
        Map<String, Object> map = new LinkedHashMap<>(referentielMapper.toOption(secteur.getId(), secteur.getName()));
        map.put("slug", text(secteur.getSlug()));
        map.put("primeChart", secteur.isPrimeChart());
        map.put("primeTpme", secteur.isPrimeTpme());
        map.put("tourisme", secteur.isTourisme());
        map.put("isTourisme", secteur.isTourisme());
        return map;
    }

    private String text(String value) {
        return value != null ? value : "";
    }
}

package ma.gov.invest.pfe.service.impl;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.Partenaire;
import ma.gov.invest.pfe.support.FichierPathResolver;
import ma.gov.invest.pfe.repository.PartenaireRepository;
import ma.gov.invest.pfe.service.PartenaireService;
import ma.gov.invest.pfe.service.support.CacheVersionService;

@Service
public class PartenaireServiceImpl extends AbstractEntityService<Partenaire> implements PartenaireService {

    private final PartenaireRepository partenaireRepository;
    private final FichierPathResolver fichierPathResolver;

    public PartenaireServiceImpl(PartenaireRepository partenaireRepository, FichierPathResolver fichierPathResolver,
        CacheVersionService cacheVersion) {
        super(partenaireRepository, cacheVersion);
        this.partenaireRepository = partenaireRepository;
        this.fichierPathResolver = fichierPathResolver;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> partenaires() {
        List<Map<String, Object>> items = partenaireRepository.findAll(Sort.by("title")).stream()
            .filter(Partenaire::isPublished)
            .map(p -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("id", p.getId());
                m.put("title", nz(p.getTitle()));
                m.put("linkUrl", nz(p.getLinkUrl()));
                m.put("logoUrl", fichierPathResolver.resolveApiUrl(nz(p.getLogoUri())));
                return m;
            }).toList();
        return Map.of("items", items);
    }

    private String nz(String s) {
        return s != null ? s : "";
    }
}

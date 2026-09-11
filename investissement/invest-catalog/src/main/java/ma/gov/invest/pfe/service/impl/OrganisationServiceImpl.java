package ma.gov.invest.pfe.service.impl;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.Organisation;
import ma.gov.invest.pfe.repository.OrganisationRepository;
import ma.gov.invest.pfe.service.OrganisationService;
import ma.gov.invest.pfe.service.support.CacheVersionService;

@Service
public class OrganisationServiceImpl extends AbstractEntityService<Organisation> implements OrganisationService {

    private final OrganisationRepository organisationRepository;

    public OrganisationServiceImpl(OrganisationRepository organisationRepository, CacheVersionService cacheVersion) {
        super(organisationRepository, cacheVersion);
        this.organisationRepository = organisationRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> findPublishedForPortail() {
        return organisationRepository.findByPublishedTrueOrderByTitleAsc().stream()
            .map(b -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("id", b.getId());
                m.put("title", nz(b.getTitle()));
                m.put("contact", nz(b.getContact()));
                m.put("email", nz(b.getEmail()));
                m.put("num_tel", nz(b.getNumTel()));
                return m;
            }).toList();
    }

    private String nz(String s) {
        return s != null ? s : "";
    }
}

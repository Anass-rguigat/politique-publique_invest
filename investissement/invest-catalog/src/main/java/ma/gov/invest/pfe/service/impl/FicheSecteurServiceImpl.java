package ma.gov.invest.pfe.service.impl;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.FicheSecteur;
import ma.gov.invest.pfe.mapper.FicheMapper;
import ma.gov.invest.pfe.repository.FicheSecteurRepository;
import ma.gov.invest.pfe.service.FicheSecteurService;
import ma.gov.invest.pfe.service.support.CacheVersionService;
import ma.gov.invest.pfe.service.support.EntityAssociations;

@Service
public class FicheSecteurServiceImpl extends AbstractEntityService<FicheSecteur> implements FicheSecteurService {

    private final FicheSecteurRepository ficheSecteurRepository;
    private final FicheMapper ficheMapper;
    private final EntityAssociations entityAssociations;

    public FicheSecteurServiceImpl(FicheSecteurRepository ficheSecteurRepository, FicheMapper ficheMapper,
        EntityAssociations entityAssociations, CacheVersionService cacheVersion) {
        super(ficheSecteurRepository, cacheVersion);
        this.ficheSecteurRepository = ficheSecteurRepository;
        this.ficheMapper = ficheMapper;
        this.entityAssociations = entityAssociations;
    }

    @Override
    @Transactional
    public FicheSecteur save(FicheSecteur entity) {
        if (entity.getId() != null) {
            var existing = findById(entity.getId());
            if ((entity.getFichierImage() == null || entity.getFichierImage().isBlank())
                && existing.getFichierImage() != null && !existing.getFichierImage().isBlank()) {
                entity.setFichierImage(existing.getFichierImage());
            }
        }
        entityAssociations.apply(entity);
        return super.save(entity);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> findPublishedForPortail() {
        return ficheSecteurRepository.findByPublishedTrueOrderByTitleAsc().stream()
            .map(ficheMapper::toPortailDto)
            .toList();
    }
}

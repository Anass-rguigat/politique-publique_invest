package ma.gov.invest.pfe.service.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.DocumentReglementation;
import ma.gov.invest.pfe.repository.DocumentReglementationRepository;
import ma.gov.invest.pfe.service.DocumentReglementationService;
import ma.gov.invest.pfe.service.support.CacheVersionService;
import ma.gov.invest.pfe.service.support.EntityAssociations;

@Service
public class DocumentReglementationServiceImpl extends AbstractEntityService<DocumentReglementation>
    implements DocumentReglementationService {

    private final EntityAssociations entityAssociations;

    public DocumentReglementationServiceImpl(DocumentReglementationRepository documentReglementationRepository,
        EntityAssociations entityAssociations, CacheVersionService cacheVersion) {
        super(documentReglementationRepository, cacheVersion);
        this.entityAssociations = entityAssociations;
    }

    @Override
    @Transactional
    public DocumentReglementation save(DocumentReglementation entity) {
        entityAssociations.apply(entity);
        return super.save(entity);
    }
}

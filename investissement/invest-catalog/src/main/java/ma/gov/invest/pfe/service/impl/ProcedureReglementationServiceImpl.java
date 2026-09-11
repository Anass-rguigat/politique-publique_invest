package ma.gov.invest.pfe.service.impl;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.ProcedureReglementation;
import ma.gov.invest.pfe.repository.DocumentReglementationRepository;
import ma.gov.invest.pfe.repository.ProcedureReglementationRepository;
import ma.gov.invest.pfe.service.ProcedureReglementationService;
import ma.gov.invest.pfe.service.support.CacheVersionService;
import ma.gov.invest.pfe.support.FichierPathResolver;

@Service
public class ProcedureReglementationServiceImpl extends AbstractEntityService<ProcedureReglementation>
    implements ProcedureReglementationService {

    private final ProcedureReglementationRepository procedureReglementationRepository;
    private final DocumentReglementationRepository documentReglementationRepository;
    private final FichierPathResolver fichierPathResolver;

    public ProcedureReglementationServiceImpl(ProcedureReglementationRepository procedureReglementationRepository,
        DocumentReglementationRepository documentReglementationRepository,
        FichierPathResolver fichierPathResolver,
        CacheVersionService cacheVersion) {
        super(procedureReglementationRepository, cacheVersion);
        this.procedureReglementationRepository = procedureReglementationRepository;
        this.documentReglementationRepository = documentReglementationRepository;
        this.fichierPathResolver = fichierPathResolver;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> reglementationsDocuments() {
        List<Map<String, Object>> tabs = procedureReglementationRepository.findAll(Sort.by("title")).stream()
            .filter(ProcedureReglementation::isPublished)
            .map(procedure -> {
                Map<String, Object> tab = new LinkedHashMap<>();
                tab.put("id", procedure.getId());
                tab.put("title", nz(procedure.getTitle()));
                List<Map<String, Object>> docs = documentReglementationRepository
                    .findByProcedure_IdOrderByTitleAsc(procedure.getId()).stream()
                    .filter(d -> d.isPublished())
                    .map(doc -> {
                        Map<String, Object> d = new LinkedHashMap<>();
                        d.put("id", doc.getId());
                        d.put("title", nz(doc.getTitle()));
                        String fileUrl = fichierPathResolver.resolveApiUrl(nz(doc.getFichierUri()));
                        d.put("fileUrl", fileUrl);
                        if (!fileUrl.isBlank()) {
                            int slash = fileUrl.lastIndexOf('/');
                            d.put("fileName", slash >= 0 ? fileUrl.substring(slash + 1) : fileUrl);
                        }
                        return d;
                    }).toList();
                tab.put("docs", docs);
                return tab;
            }).toList();
        return Map.of("tabs", tabs);
    }

    private String nz(String s) {
        return s != null ? s : "";
    }
}

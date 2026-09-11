package ma.gov.invest.pfe.service.impl;

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.ProduitFinancier;
import ma.gov.invest.pfe.entity.TypeReferentiel;
import ma.gov.invest.pfe.entity.TypeReferentiel.Groupe;
import ma.gov.invest.pfe.repository.ProduitFinancierRepository;
import ma.gov.invest.pfe.repository.TypeReferentielRepository;
import ma.gov.invest.pfe.service.ProduitFinancierService;
import ma.gov.invest.pfe.service.support.CacheVersionService;
import ma.gov.invest.pfe.support.FichierPathResolver;

@Service
public class ProduitFinancierServiceImpl extends AbstractEntityService<ProduitFinancier>
    implements ProduitFinancierService {

    private final ProduitFinancierRepository produitFinancierRepository;
    private final TypeReferentielRepository typeReferentielRepository;
    private final FichierPathResolver fichierPathResolver;

    public ProduitFinancierServiceImpl(
        ProduitFinancierRepository produitFinancierRepository,
        TypeReferentielRepository typeReferentielRepository,
        FichierPathResolver fichierPathResolver,
        CacheVersionService cacheVersion) {
        super(produitFinancierRepository, cacheVersion);
        this.produitFinancierRepository = produitFinancierRepository;
        this.typeReferentielRepository = typeReferentielRepository;
        this.fichierPathResolver = fichierPathResolver;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> bankSolutionsTaxonomies() {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("institution_bancaire", taxonomyOptions(Groupe.INSTITUTION_BANCAIRE));
        out.put("produit_bancaire", taxonomyOptions(Groupe.PRODUIT_BANCAIRE));
        out.put("type_banque", taxonomyOptions(Groupe.TYPE_BANQUE));
        out.put("type_produit_bancaire", taxonomyOptions(Groupe.TYPE_PRODUIT_BANCAIRE));
        return out;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> bankSolutionsProduits(
        int page,
        int limit,
        String institution,
        String produit,
        String typeBanque,
        String typeProduit) {
        int safePage = Math.max(1, page);
        int safeLimit = Math.min(50, Math.max(1, limit));
        List<String> fInstitution = parseFilterIds(institution);
        List<String> fProduit = parseFilterIds(produit);
        List<String> fTypeBanque = parseFilterIds(typeBanque);
        List<String> fTypeProduit = parseFilterIds(typeProduit);

        Map<String, String> namesById = typeReferentielRepository.findAll().stream()
            .collect(Collectors.toMap(TypeReferentiel::getId, TypeReferentiel::getName, (a, b) -> a));

        List<Map<String, Object>> matched = produitFinancierRepository.findAll(Sort.by("title")).stream()
            .filter(ProduitFinancier::isPublished)
            .filter(p -> matchesField(p.getInstitutionId(), fInstitution))
            .filter(p -> matchesField(p.getProduitBancaireId(), fProduit))
            .filter(p -> matchesField(p.getTypeBanqueId(), fTypeBanque))
            .filter(p -> matchesField(p.getTypeProduitId(), fTypeProduit))
            .map(p -> toPortailItem(p, namesById))
            .toList();

        int total = matched.size();
        int totalPages = safeLimit > 0 ? (int) Math.ceil((double) total / safeLimit) : 1;
        int from = Math.min((safePage - 1) * safeLimit, total);
        int to = Math.min(from + safeLimit, total);
        List<Map<String, Object>> items = matched.subList(from, to);

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("items", items);
        resp.put("total", total);
        resp.put("totalPages", totalPages);
        resp.put("hasNext", safePage < totalPages);
        return resp;
    }

    private List<Map<String, String>> taxonomyOptions(Groupe groupe) {
        return typeReferentielRepository.findByGroupeAndPublishedTrueOrderByNameAsc(groupe).stream()
            .map(t -> Map.of("id", t.getId(), "name", nz(t.getName())))
            .toList();
    }

    private Map<String, Object> toPortailItem(ProduitFinancier p, Map<String, String> namesById) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("title", nz(p.getTitle()));
        m.put("description", nz(p.getDescription()));
        m.put("linkUrl", nz(p.getLinkUri()));
        m.put("imageUrl", fichierPathResolver.resolveApiUrl(nz(p.getFichierImage())));
        m.put("institutionName", resolveName(p.getInstitutionId(), namesById));
        m.put("produitName", resolveName(p.getProduitBancaireId(), namesById));
        m.put("typeBanqueName", resolveName(p.getTypeBanqueId(), namesById));
        m.put("typeProduitName", resolveName(p.getTypeProduitId(), namesById));
        return m;
    }

    private String resolveName(String id, Map<String, String> namesById) {
        if (id == null || id.isBlank()) {
            return "";
        }
        return nz(namesById.get(id));
    }

    private boolean matchesField(String value, List<String> filters) {
        if (filters.isEmpty()) {
            return true;
        }
        String normalized = nz(value);
        if (normalized.isBlank()) {
            return false;
        }
        return filters.contains(normalized);
    }

    private List<String> parseFilterIds(String raw) {
        if (raw == null || raw.isBlank()) {
            return List.of();
        }
        return Arrays.stream(raw.split(","))
            .map(String::trim)
            .filter(s -> !s.isBlank())
            .toList();
    }

    private String nz(String s) {
        return s != null ? s : "";
    }
}

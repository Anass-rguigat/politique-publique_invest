package ma.gov.invest.pfe.service.impl;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.MecanismeFinancement;
import ma.gov.invest.pfe.entity.TypeReferentiel;
import ma.gov.invest.pfe.entity.TypeReferentiel.Groupe;
import ma.gov.invest.pfe.repository.MecanismeFinancementRepository;
import ma.gov.invest.pfe.repository.TypeReferentielRepository;
import ma.gov.invest.pfe.service.MecanismeFinancementService;
import ma.gov.invest.pfe.service.support.CacheVersionService;
import ma.gov.invest.pfe.support.FichierPathResolver;

@Service
public class MecanismeFinancementServiceImpl extends AbstractEntityService<MecanismeFinancement>
    implements MecanismeFinancementService {

    private final MecanismeFinancementRepository mecanismeFinancementRepository;
    private final TypeReferentielRepository typeReferentielRepository;
    private final FichierPathResolver fichierPathResolver;

    public MecanismeFinancementServiceImpl(
        MecanismeFinancementRepository mecanismeFinancementRepository,
        TypeReferentielRepository typeReferentielRepository,
        FichierPathResolver fichierPathResolver,
        CacheVersionService cacheVersion) {
        super(mecanismeFinancementRepository, cacheVersion);
        this.mecanismeFinancementRepository = mecanismeFinancementRepository;
        this.typeReferentielRepository = typeReferentielRepository;
        this.fichierPathResolver = fichierPathResolver;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> mecanismesTaxonomies() {
        List<MecanismeFinancement> published = mecanismeFinancementRepository.findAll().stream()
            .filter(MecanismeFinancement::isPublished)
            .toList();

        Set<String> usedTypeSoutien = collectIds(published, MecanismeFinancement::getTypeSoutienIds);
        Set<String> usedTypeOrganisme = collectIds(published, MecanismeFinancement::getTypeOrganismeIds);
        Set<String> usedCible = collectIds(published, MecanismeFinancement::getCibleNormaliseIds);
        Set<String> usedOrganisme = collectIds(published, MecanismeFinancement::getOrganismeIds);

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("type_soutien", taxonomyOptionsUsed(Groupe.TYPE_SOUTIEN, usedTypeSoutien));
        out.put("type_organisme", taxonomyOptionsUsed(Groupe.TYPE_ORGANISME, usedTypeOrganisme));
        out.put("cible_normalise", taxonomyOptionsUsed(Groupe.CIBLE_NORMALISE, usedCible));
        out.put("organisme", taxonomyOptionsUsed(Groupe.ORGANISME, usedOrganisme));
        return out;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> mecanismesItems(
        int page,
        int limit,
        String typeSoutien,
        String typeOrganisme,
        String cibleNormalise,
        String organisme) {
        int safePage = Math.max(1, page);
        int safeLimit = Math.min(50, Math.max(1, limit));
        List<String> fTypeSoutien = parseFilterIds(typeSoutien);
        List<String> fTypeOrganisme = parseFilterIds(typeOrganisme);
        List<String> fCible = parseFilterIds(cibleNormalise);
        List<String> fOrganisme = parseFilterIds(organisme);

        Map<String, String> namesById = typeReferentielRepository.findAll().stream()
            .collect(Collectors.toMap(TypeReferentiel::getId, TypeReferentiel::getName, (a, b) -> a));

        List<Map<String, Object>> matched = mecanismeFinancementRepository.findAll(Sort.by("title")).stream()
            .filter(MecanismeFinancement::isPublished)
            .filter(m -> matchesDimension(m.getTypeSoutienIds(), fTypeSoutien))
            .filter(m -> matchesDimension(m.getTypeOrganismeIds(), fTypeOrganisme))
            .filter(m -> matchesDimension(m.getCibleNormaliseIds(), fCible))
            .filter(m -> matchesDimension(m.getOrganismeIds(), fOrganisme))
            .map(m -> toPortailItem(m, namesById))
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

    private List<Map<String, String>> taxonomyOptionsUsed(Groupe groupe, Set<String> usedIds) {
        if (usedIds == null || usedIds.isEmpty()) {
            return List.of();
        }
        return typeReferentielRepository.findByGroupeAndPublishedTrueOrderByNameAsc(groupe).stream()
            .filter(t -> usedIds.contains(t.getId()))
            .map(t -> Map.of("id", t.getId(), "name", nz(t.getName())))
            .toList();
    }

    private Set<String> collectIds(
        List<MecanismeFinancement> mecanismes,
        java.util.function.Function<MecanismeFinancement, Set<String>> getter) {
        Set<String> out = new LinkedHashSet<>();
        for (MecanismeFinancement m : mecanismes) {
            Set<String> ids = getter.apply(m);
            if (ids == null || ids.isEmpty()) {
                continue;
            }
            for (String id : ids) {
                if (id != null && !id.isBlank()) {
                    out.add(id);
                }
            }
        }
        return out;
    }

    private Map<String, Object> toPortailItem(MecanismeFinancement m, Map<String, String> namesById) {
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("id", m.getId());
        row.put("title", nz(m.getTitle()));
        row.put("description", nz(m.getDescription()));
        row.put("fileUrl", fichierPathResolver.resolveApiUrl(nz(m.getFileUri())));
        row.put("typeSoutienNames", resolveNames(m.getTypeSoutienIds(), namesById));
        row.put("typeOrganismeNames", resolveNames(m.getTypeOrganismeIds(), namesById));
        row.put("cibleNormaliseNames", resolveNames(m.getCibleNormaliseIds(), namesById));
        row.put("organismeNames", resolveNames(m.getOrganismeIds(), namesById));
        return row;
    }

    private List<String> resolveNames(Set<String> ids, Map<String, String> namesById) {
        if (ids == null || ids.isEmpty()) {
            return List.of();
        }
        List<String> out = new ArrayList<>();
        Set<String> seen = new LinkedHashSet<>();
        for (String id : ids) {
            String name = namesById.get(id);
            if (name == null || name.isBlank() || seen.contains(name)) {
                continue;
            }
            seen.add(name);
            out.add(name);
        }
        return out;
    }

    private boolean matchesDimension(Set<String> values, List<String> filterIds) {
        if (filterIds.isEmpty()) {
            return true;
        }
        if (values == null || values.isEmpty()) {
            return false;
        }
        for (String filterId : filterIds) {
            if (values.contains(filterId)) {
                return true;
            }
        }
        return false;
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

package ma.gov.invest.pfe.service.impl;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ma.gov.invest.pfe.entity.Activite;
import ma.gov.invest.pfe.entity.Branche;
import ma.gov.invest.pfe.entity.Secteur;
import ma.gov.invest.pfe.repository.ActiviteRepository;
import ma.gov.invest.pfe.repository.BrancheRepository;
import ma.gov.invest.pfe.repository.MetierAvenirRepository;
import ma.gov.invest.pfe.repository.ProvinceRepository;
import ma.gov.invest.pfe.repository.RegionRepository;
import ma.gov.invest.pfe.repository.SecteurRepository;
import ma.gov.invest.pfe.service.SimulateurService;

@Service
public class SimulateurServiceImpl implements SimulateurService {

    private static final List<Map<String, Object>> GROUPES = List.of(
        Map.of("value", "agro_pharma_dur", "label", "Agro / Pharma / Dur", "seuil", 20),
        Map.of("value", "autres_manufacturieres", "label", "Autres manufacturières", "seuil", 40)
    );

    private final RegionRepository regionRepository;
    private final ProvinceRepository provinceRepository;
    private final SecteurRepository secteurRepository;
    private final BrancheRepository brancheRepository;
    private final ActiviteRepository activiteRepository;
    private final MetierAvenirRepository metierAvenirRepository;

    public SimulateurServiceImpl(
        RegionRepository regionRepository,
        ProvinceRepository provinceRepository,
        SecteurRepository secteurRepository,
        BrancheRepository brancheRepository,
        ActiviteRepository activiteRepository,
        MetierAvenirRepository metierAvenirRepository) {
        this.regionRepository = regionRepository;
        this.provinceRepository = provinceRepository;
        this.secteurRepository = secteurRepository;
        this.brancheRepository = brancheRepository;
        this.activiteRepository = activiteRepository;
        this.metierAvenirRepository = metierAvenirRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> charteData() {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("regions", regionRepository.findByPublishedTrueOrderByNameAsc().stream()
            .map(r -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("id", r.getId());
                m.put("name", r.getName());
                m.put("slug", r.getSlug() != null ? r.getSlug() : "");
                return m;
            }).toList());
        out.put("provinces", provinceRepository.findByPublishedTrueOrderByTitleAsc().stream()
            .map(p -> Map.of(
                "id", p.getId(),
                "name", p.getTitle(),
                "categorie", p.getCategorie() != null ? p.getCategorie() : "HORS",
                "region", p.getRegion() != null ? p.getRegion().getName() : ""
            )).toList());
        out.put("secteurs", secteurRepository.findByPublishedTrueOrderByNameAsc().stream()
            .map(s -> Map.of(
                "id", s.getId(),
                "name", s.getName(),
                "prime_pct", s.isPrimeChart() ? 5 : 0
            )).toList());
        out.put("metiers", metierAvenirRepository.findByPublishedTrueOrderByNameAsc().stream()
            .map(m -> Map.<String, Object>of("id", m.getId(), "name", m.getName()))
            .toList());
        out.put("groupes", GROUPES);
        return out;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> tpmeData() {
        List<Secteur> secteurs = secteurRepository.findByPublishedTrueAndPrimeTpmeTrueOrderByNameAsc();
        List<Branche> branches = brancheRepository.findByPublishedTrueOrderByTitleAsc();
        List<Activite> activites = activiteRepository.findByPublishedTrueOrderByTitleAsc();

        Map<String, List<Map<String, Object>>> branchesBySecteur = branches.stream()
            .filter(b -> b.getSecteur() != null)
            .collect(Collectors.groupingBy(b -> b.getSecteur().getId(),
                Collectors.mapping(b -> Map.<String, Object>of("id", b.getId(), "name", b.getTitle()), Collectors.toList())));

        Map<String, List<Map<String, Object>>> activitesByBranche = activites.stream()
            .filter(a -> a.getBranche() != null)
            .collect(Collectors.groupingBy(a -> a.getBranche().getId(),
                Collectors.mapping(a -> Map.<String, Object>of("id", a.getId(), "name", a.getTitle()), Collectors.toList())));

        List<Map<String, Object>> hierarchy = secteurs.stream().map(s -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", s.getId());
            m.put("name", s.getName());
            m.put("prime_pct", 0);
            m.put("is_tourisme", s.isTourisme());
            List<Map<String, Object>> secteurBranches = branchesBySecteur.getOrDefault(s.getId(), List.of()).stream()
                .map(b -> {
                    Map<String, Object> bm = new LinkedHashMap<>(b);
                    bm.put("activites", activitesByBranche.getOrDefault(b.get("id"), List.of()));
                    return bm;
                }).toList();
            m.put("branches", secteurBranches);
            return m;
        }).toList();

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("regions", regionRepository.findByPublishedTrueOrderByNameAsc().stream()
            .map(r -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("id", r.getId());
                m.put("name", r.getName());
                m.put("slug", r.getSlug() != null ? r.getSlug() : "");
                return m;
            }).toList());
        out.put("provinces", provinceRepository.findByPublishedTrueOrderByTitleAsc().stream()
            .map(p -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("id", p.getId());
                m.put("name", p.getTitle());
                m.put("categorie", nz(p.getCategorie()));
                m.put("region", p.getRegion() != null ? p.getRegion().getName() : "");
                m.put("region_id", p.getRegion() != null ? p.getRegion().getId() : "");
                return m;
            }).toList());
        out.put("secteurs", hierarchy);
        return out;
    }

    @Override
    public Map<String, Object> calculateCharte(Map<String, Object> input) {
        List<String> errors = new ArrayList<>();
        double capex = dbl(input.get("capex"));
        int emplois = intVal(input.get("emplois"));

        boolean eligible = (capex >= 50 && emplois >= 50) || emplois >= 150;
        if (!eligible) {
            Map<String, Object> out = new LinkedHashMap<>();
            out.put("eligible", false);
            out.put("errors", List.of("Non éligible : CAPEX ≥ 50 MDH et Emplois ≥ 50, ou Emplois ≥ 150."));
            return out;
        }

        double masseFem = dbl(input.get("masse_feminine"));
        String secteurName = str(input.get("secteur"));
        double secteurPrime = dbl(input.get("secteur_prime"));
        String provinceName = str(input.get("province"));
        String provinceCat = normalizeCat(str(input.get("province_categorie")));

        double ratio = capex > 0 ? emplois / capex : 0;
        int primeRatio = ratio >= 3 ? 10 : ratio >= 1.5 ? 7 : ratio >= 1 ? 5 : 0;
        int primeGenre = masseFem >= 30 ? 3 : 0;
        int primeSectorielle = secteurName.isEmpty() ? 0 : (int) Math.round(secteurPrime);
        int primeTerritoriale = territorialPrime(provinceCat);

        @SuppressWarnings("unchecked")
        List<Object> metiers = input.get("metiers") instanceof List<?> list ? (List<Object>) list : List.of();
        int primeMetier = metiers.isEmpty() ? 0 : 3;

        boolean critOblig = bool(input.get("critere_obligatoire"));
        @SuppressWarnings("unchecked")
        List<Object> critsSimples = input.get("criteres_simples") instanceof List<?> list ? (List<Object>) list : List.of();
        int primeDurable = critOblig && critsSimples.size() >= 2 ? 3 : 0;

        String groupe = str(input.get("groupe"));
        Object achats = input.get("achats_locaux");
        Object valeur = input.get("valeur_ajoutee");
        Object marge = input.get("marge_brute");
        Object ca = input.get("chiffre_affaires");

        int primeIntegration = 0;
        Double integrationRatio = null;
        Integer groupeSeuil = null;

        if (!groupe.isEmpty()) {
            Map<String, Object> gInfo = GROUPES.stream()
                .filter(g -> groupe.equals(g.get("value")))
                .findFirst()
                .orElse(null);
            if (gInfo != null) {
                groupeSeuil = (Integer) gInfo.get("seuil");
            }
            if (isBlank(achats) || isBlank(valeur) || isBlank(marge) || isBlank(ca)) {
                errors.add("Tous les champs Intégration locale sont requis.");
            } else {
                double caVal = dbl(ca);
                if (caVal > 0) {
                    integrationRatio = ((dbl(achats) + dbl(valeur) + dbl(marge)) / caVal) * 100;
                    if ("agro_pharma_dur".equals(groupe) && integrationRatio >= 20) {
                        primeIntegration = 3;
                    } else if ("autres_manufacturieres".equals(groupe) && integrationRatio >= 40) {
                        primeIntegration = 3;
                    }
                }
            }
        }

        int raw = primeRatio + primeGenre + primeMetier + primeDurable + primeIntegration
            + primeTerritoriale + primeSectorielle;
        int total = Math.min(raw, 30);
        double subventionMdh = Math.round((total * capex) / 100.0 * 10000.0) / 10000.0;
        long subventionMad = Math.round(subventionMdh * 1_000_000);

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("eligible", true);
        out.put("errors", errors);
        out.put("prime_ratio", primeRatio);
        out.put("prime_genre", primeGenre);
        out.put("prime_sectorielle", primeSectorielle);
        out.put("prime_territoriale", primeTerritoriale);
        out.put("prime_metier", primeMetier);
        out.put("prime_durable", primeDurable);
        out.put("prime_integration", primeIntegration);
        out.put("prime_total_raw", raw);
        out.put("prime_total", total);
        out.put("plafond_applique", raw > 30);
        out.put("subvention_mdh", subventionMdh);
        out.put("subvention_mad", subventionMad);
        out.put("ratio_emploi_capex", Math.round(ratio * 1000.0) / 1000.0);
        out.put("integration_ratio", integrationRatio != null ? Math.round(integrationRatio * 100.0) / 100.0 : null);
        out.put("categorie_province", provinceCat);
        out.put("groupe_seuil", groupeSeuil);
        out.put("secteur", secteurName);
        out.put("province", provinceName);
        out.put("metiers_count", metiers.size());
        return out;
    }

    @Override
    public Map<String, Object> calculateTpme(Map<String, Object> input) {
        List<String> errors = new ArrayList<>();

        String provinceName = str(input.get("province_name"));
        String provinceCat = normalizeCat(str(input.get("province_categorie")));
        double apport = dbl(input.get("apport"));
        String secteurName = str(input.get("secteur_name"));
        String brancheName = str(input.get("branche_name"));
        boolean secteurTourisme = resolveSecteurTourisme(secteurName, bool(input.get("secteur_tourisme")));
        String activiteName = str(input.get("activite_name"));
        double montant = dbl(input.get("montant"));
        int emplois = intVal(input.get("emplois"));
        boolean entreprisePub = bool(input.get("entreprise_publique"));
        Object capital200Obj = input.get("capital_200");
        double capitalPct = dbl(input.get("capital_pct"));
        boolean societe3ans = bool(input.get("societe_3ans"));
        @SuppressWarnings("unchecked")
        List<Object> caAnnees = input.get("ca_annees") instanceof List<?> list ? (List<Object>) list : List.of(0, 0, 0);

        boolean eligible = true;

        if (provinceName.isEmpty()) {
            eligible = false;
            errors.add("Sélectionnez une province/préfecture.");
        }
        if (apport < 10) {
            eligible = false;
            errors.add("L'apport en fonds propres doit être ≥ 10%.");
        }
        if (secteurName.isEmpty()) {
            eligible = false;
            errors.add("Sélectionnez un secteur d'activité.");
        }
        if (brancheName.isEmpty()) {
            eligible = false;
            errors.add("Sélectionnez une branche dans le secteur choisi.");
        }
        if (montant < 1 || montant > 50) {
            eligible = false;
            errors.add("Le montant d'investissement doit être entre 1 et 50 MDH.");
        }
        if (emplois <= 0) {
            eligible = false;
            errors.add("Insérez le nombre d'emplois stables à créer.");
        }

        double ratio = montant > 0 ? emplois / montant : 0;
        // MVP Flask: ratio_min = 1.0 if is_tourisme else 1.5 (flag dynamique, pas le nom du secteur)
        double ratioMin = secteurTourisme ? 1.0 : 1.5;
        if (montant > 0 && ratio < ratioMin) {
            eligible = false;
            errors.add(String.format(
                "Ratio emplois/MDH = %.2f — minimum requis : %.1f%s.",
                ratio, ratioMin, secteurTourisme ? " (secteur tourisme)" : ""
            ));
        }
        if (entreprisePub) {
            eligible = false;
            errors.add("Les entreprises publiques ou à actionnaire public ne sont pas éligibles.");
        }
        if (capital200Obj == null) {
            eligible = false;
            errors.add("Précisez si le capital est détenu par une société (CA > 200 M DH).");
        } else if (bool(capital200Obj)) {
            if (capitalPct <= 0) {
                eligible = false;
                errors.add("Renseignez le pourcentage du capital détenu.");
            } else if (capitalPct >= 25) {
                eligible = false;
                errors.add(String.format("Le pourcentage du capital détenu (%.0f%%) doit être < 25%.", capitalPct));
            }
        }
        if (societe3ans) {
            boolean okCa = false;
            for (Object v : caAnnees) {
                if (dbl(v) >= 1_000_000) {
                    okCa = true;
                    break;
                }
            }
            if (!okCa) {
                eligible = false;
                errors.add("Pour une société de plus de 3 ans, au moins une année doit avoir un CA ≥ 1 000 000 DH.");
            }
        }

        int primeCategorie = territorialPrime(provinceCat);
        int primeActivite = activiteName.isEmpty() ? 0 : 10;
        int primeRatio;
        if (ratio >= 10) {
            primeRatio = 10;
        } else if (ratio >= 5) {
            primeRatio = 7;
        } else if (ratio >= 2) {
            primeRatio = 5;
        } else {
            primeRatio = 0;
        }

        int primeTotalRaw = primeCategorie + primeActivite + primeRatio;
        int primeTotal = Math.min(primeTotalRaw, 30);
        double subventionMdh = eligible ? Math.round((primeTotal * montant) / 100.0 * 10000.0) / 10000.0 : 0;
        long subventionDh = eligible ? Math.round(subventionMdh * 1_000_000) : 0;

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("eligible", eligible);
        out.put("errors", errors);
        out.put("prime_categorie", primeCategorie);
        out.put("prime_activite", primeActivite);
        out.put("prime_ratio", primeRatio);
        out.put("prime_total_raw", primeTotalRaw);
        out.put("prime_total", primeTotal);
        out.put("plafond_applique", primeTotalRaw > 30);
        out.put("subvention_mdh", subventionMdh);
        out.put("subvention_dh", subventionDh);
        out.put("ratio", Math.round(ratio * 1000.0) / 1000.0);
        out.put("ratio_min", ratioMin);
        out.put("province_cat", provinceCat);
        out.put("activite_name", activiteName);
        out.put("secteur_name", secteurName);
        out.put("branche_name", brancheName);
        return out;
    }

    private static final Set<String> INV_BAS = Set.of(
        "< 5000 Dirhams",
        "Entre 5 000 et 50 000 Dirhams",
        "Entre 50 000 et 100 000 Dirhams"
    );

    private static final Map<String, String> FORME_DESCRIPTIONS = Map.of(
        "Auto entrepreneur \"AE\"",
        "L'auto-entrepreneur est toute personne physique qui exerce, à titre individuel, une activité industrielle, commerciale ou artisanale ou prestataire de services dont le chiffre d'affaires annuel ne dépasse pas : 500 000 MAD pour les activités commerciales ; 200 000 MAD pour les prestations de services.",
        "Entreprise individuelle",
        "L'entreprise individuelle est exploitée en nom personnel par une personne physique. Simple à créer, sans mise de fonds minimale obligatoire, elle permet à l'entrepreneur d'être seul maître à bord.",
        "Société à Responsabilité Limitée à Associé Unique \"SARL AU\"",
        "Une SARL avec un seul associé qui détient 100 % des parts et 100 % des bénéfices, tout en bénéficiant d'une responsabilité limitée à ses apports.",
        "Société en nom collectif (SNC)",
        "Société de personnes où les associés sont responsables indéfiniment et solidairement des dettes sociales. Les parts ne sont pas librement cessibles.",
        "Société à responsabilité limitée \"SARL\"",
        "La forme juridique la plus répandue au Maroc pour exercer une activité commerciale à plusieurs associés. Responsabilité limitée aux apports, capital minimum de 1 MAD.",
        "Association / Coopérative",
        "Structure collective créée dans un but non lucratif ou d'intérêt commun, sans partage de bénéfices.",
        "Aucune forme juridique ne correspond",
        ""
    );

    @Override
    public Map<String, Object> simulateurQuestions() {
        return Map.of(
            "steps", List.of(
                Map.of("key", "createur", "label", "Souhaitez-vous créer ?"),
                Map.of("key", "lucratif", "label", "Votre activité est-elle à but lucratif ?"),
                Map.of("key", "investissement", "label", "Volume d'investissement prévu ?"),
                Map.of("key", "liberale", "label", "S'agit-il d'une activité libérale ?"),
                Map.of("key", "activite", "label", "Quelle sera l'activité de votre entreprise ?"),
                Map.of("key", "associer_capital", "label", "Souhaitez-vous associer capital et patrimoine ?")
            )
        );
    }

    @Override
    public Map<String, Object> simulateurCalculate(Map<String, Object> input) {
        String resultat = calculerFormeJuridique(input);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("resultat", resultat);
        out.put("description", FORME_DESCRIPTIONS.getOrDefault(resultat, ""));
        return out;
    }

    private String calculerFormeJuridique(Map<String, Object> input) {
        String createur = str(input.get("createur"));
        String lucratif = str(input.get("lucratif"));
        String investissement = str(input.get("investissement"));
        String liberale = str(input.get("liberale"));
        String associerCapital = str(input.get("associer_capital"));

        if ("Plusieurs".equals(createur)) {
            if ("Non".equals(lucratif)) {
                return "Association / Coopérative";
            }
            return "Oui".equals(associerCapital)
                ? "Société en nom collectif (SNC)"
                : "Société à responsabilité limitée \"SARL\"";
        }
        if ("Non".equals(lucratif)) {
            return "Aucune forme juridique ne correspond";
        }
        if ("Non".equals(associerCapital)) {
            return "Société à Responsabilité Limitée à Associé Unique \"SARL AU\"";
        }
        if ("Oui".equals(liberale) || INV_BAS.contains(investissement)) {
            return "Auto entrepreneur \"AE\"";
        }
        return "Entreprise individuelle";
    }

    private int territorialPrime(String cat) {
        return switch (cat) {
            case "A" -> 10;
            case "B" -> 15;
            default -> 0;
        };
    }

    /**
     * Tourisme rule is driven by the secteur flag {@code is_tourisme} in DB (same as MVP Flask),
     * never by secteur name. Client flag is only a fallback if the name is unknown.
     */
    private boolean resolveSecteurTourisme(String secteurName, boolean clientFlag) {
        if (secteurName == null || secteurName.isBlank()) {
            return clientFlag;
        }
        return secteurRepository.findFirstByNameIgnoreCase(secteurName.trim())
            .map(Secteur::isTourisme)
            .orElse(clientFlag);
    }

    private String normalizeCat(String raw) {
        if (raw == null || raw.isBlank()) return "HORS";
        String v = raw.trim().toUpperCase();
        return "A".equals(v) || "B".equals(v) ? v : "HORS";
    }

    private String str(Object v) {
        return v == null ? "" : String.valueOf(v).trim();
    }

    private double dbl(Object v) {
        if (v == null || "".equals(String.valueOf(v).trim())) return 0;
        if (v instanceof Number n) return n.doubleValue();
        try {
            return Double.parseDouble(String.valueOf(v).trim());
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    private int intVal(Object v) {
        return (int) Math.round(dbl(v));
    }

    private boolean bool(Object v) {
        if (v instanceof Boolean b) return b;
        if (v == null) return false;
        String s = String.valueOf(v).trim().toLowerCase();
        return "true".equals(s) || "1".equals(s) || "yes".equals(s);
    }

    private boolean isBlank(Object v) {
        return v == null || String.valueOf(v).trim().isEmpty();
    }

    private String nz(String s) {
        return s != null ? s : "HORS";
    }
}

package ma.gov.invest.pfe.service.support;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import lombok.RequiredArgsConstructor;
import ma.gov.invest.pfe.entity.Accord;
import ma.gov.invest.pfe.entity.Activite;
import ma.gov.invest.pfe.entity.BaseEntity;
import ma.gov.invest.pfe.entity.Branche;
import ma.gov.invest.pfe.entity.FicheRegion;
import ma.gov.invest.pfe.entity.FicheSecteur;
import ma.gov.invest.pfe.entity.DocumentReglementation;
import ma.gov.invest.pfe.entity.PageContent;
import ma.gov.invest.pfe.entity.Projet;
import ma.gov.invest.pfe.entity.Province;
import ma.gov.invest.pfe.repository.ActiviteRepository;
import ma.gov.invest.pfe.repository.BrancheRepository;
import ma.gov.invest.pfe.repository.OrganisationRepository;
import ma.gov.invest.pfe.repository.PalierEmploiRepository;
import ma.gov.invest.pfe.repository.PalierInvestissementRepository;
import ma.gov.invest.pfe.repository.PaysRepository;
import ma.gov.invest.pfe.repository.ProcedureReglementationRepository;
import ma.gov.invest.pfe.repository.ProvinceRepository;
import ma.gov.invest.pfe.repository.RegionRepository;
import ma.gov.invest.pfe.repository.SecteurRepository;
import ma.gov.invest.pfe.repository.TypeAccordRepository;
import ma.gov.invest.pfe.repository.TypeReferentielRepository;

@Component
@RequiredArgsConstructor
public class EntityAssociations {

    private final RegionRepository regionRepository;
    private final SecteurRepository secteurRepository;
    private final OrganisationRepository organisationRepository;
    private final PaysRepository paysRepository;
    private final TypeAccordRepository typeAccordRepository;
    private final PalierInvestissementRepository palierInvestissementRepository;
    private final PalierEmploiRepository palierEmploiRepository;
    private final BrancheRepository brancheRepository;
    private final TypeReferentielRepository typeReferentielRepository;
    private final ProcedureReglementationRepository procedureReglementationRepository;
    private final ProvinceRepository provinceRepository;

    public void apply(FicheSecteur entity) {
        if (entity.getSecteurId() != null) {
            entity.setSecteur(load(secteurRepository, entity.getSecteurId()));
        }
    }

    public void apply(FicheRegion entity) {
        if (entity.getRegionId() != null) {
            entity.setRegion(load(regionRepository, entity.getRegionId()));
        }
    }

    public void apply(Province entity) {
        if (entity.getRegionId() != null) {
            entity.setRegion(load(regionRepository, entity.getRegionId()));
        }
    }

    public void apply(Branche entity) {
        if (entity.getSecteurId() != null) {
            entity.setSecteur(load(secteurRepository, entity.getSecteurId()));
        }
    }

    public void apply(Activite entity) {
        if (entity.getBrancheId() != null) {
            entity.setBranche(load(brancheRepository, entity.getBrancheId()));
        }
    }

    public void apply(Accord entity) {
        if (entity.getPaysId() != null) {
            entity.setPays(load(paysRepository, entity.getPaysId()));
        }
        if (entity.getTypeAccordId() != null) {
            entity.setTypeAccord(load(typeAccordRepository, entity.getTypeAccordId()));
        }
    }

    public void apply(DocumentReglementation entity) {
        if (entity.getProcedureId() != null) {
            if (entity.getProcedureId().isBlank()) {
                entity.setProcedure(null);
            } else {
                entity.setProcedure(load(procedureReglementationRepository, entity.getProcedureId()));
            }
        }
    }

    public void apply(PageContent entity) {
        if (entity.getRegionId() != null) {
            if (entity.getRegionId().isBlank()) {
                entity.setRegion(null);
            } else {
                entity.setRegion(load(regionRepository, entity.getRegionId()));
            }
        }
        if (entity.getTypeEserviceId() != null) {
            if (entity.getTypeEserviceId().isBlank()) {
                entity.setTypeEservice(null);
            } else {
                entity.setTypeEservice(load(typeReferentielRepository, entity.getTypeEserviceId()));
            }
        }
        if (entity.getTypeInfraId() != null) {
            if (entity.getTypeInfraId().isBlank()) {
                entity.setTypeInfra(null);
            } else {
                entity.setTypeInfra(load(typeReferentielRepository, entity.getTypeInfraId()));
            }
        }
    }

    public void apply(Projet entity) {
        if (entity.getRegionId() != null) {
            entity.setRegion(load(regionRepository, entity.getRegionId()));
        }
        if (entity.getSecteurId() != null) {
            entity.setSecteurLie(load(secteurRepository, entity.getSecteurId()));
        }
        if (entity.getOrganisationId() != null) {
            entity.setOrganisation(load(organisationRepository, entity.getOrganisationId()));
        }
        if (entity.getPalierInvestissementId() != null) {
            entity.setPalierInvestissement(load(palierInvestissementRepository, entity.getPalierInvestissementId()));
        }
        if (entity.getPalierEmploisId() != null) {
            entity.setPalierEmplois(load(palierEmploiRepository, entity.getPalierEmploisId()));
        }
        if (entity.getProvinceId() != null) {
            if (entity.getProvinceId().isBlank()) {
                entity.setProvince(null);
            } else {
                entity.setProvince(load(provinceRepository, entity.getProvinceId()));
            }
        }
    }

    private <T extends BaseEntity> T load(JpaRepository<T, String> repo, String id) {
        if (id == null || id.isBlank()) {
            return null;
        }
        return repo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid reference: " + id));
    }
}

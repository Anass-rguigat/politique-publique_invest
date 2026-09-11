package ma.gov.invest.pfe.service;

import java.util.List;
import java.util.Map;

import ma.gov.invest.pfe.entity.TypeReferentiel;
import ma.gov.invest.pfe.entity.TypeReferentiel.Groupe;

public interface TypeReferentielService extends EntityService<TypeReferentiel> {

    List<Map<String, Object>> findPublishedByGroupe(Groupe groupe);

    /** Public filter: only TYPE_ESERVICE values linked to at least one published e-service. */
    List<Map<String, Object>> findPublishedTypesEserviceUsed();
}

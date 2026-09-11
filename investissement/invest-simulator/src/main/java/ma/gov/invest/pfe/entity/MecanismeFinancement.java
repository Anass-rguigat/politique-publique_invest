package ma.gov.invest.pfe.entity;

import java.util.LinkedHashSet;
import java.util.Set;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "mecanisme_financement")
@Getter
@Setter
public class MecanismeFinancement extends BaseEntity {
    @Column(nullable = false, length = 300)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "file_uri", length = 500)
    private String fileUri;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "mecanisme_type_soutien", joinColumns = @JoinColumn(name = "mecanisme_id"))
    @Column(name = "referentiel_id", length = 36)
    private Set<String> typeSoutienIds = new LinkedHashSet<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "mecanisme_type_organisme", joinColumns = @JoinColumn(name = "mecanisme_id"))
    @Column(name = "referentiel_id", length = 36)
    private Set<String> typeOrganismeIds = new LinkedHashSet<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "mecanisme_cible_normalise", joinColumns = @JoinColumn(name = "mecanisme_id"))
    @Column(name = "referentiel_id", length = 36)
    private Set<String> cibleNormaliseIds = new LinkedHashSet<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "mecanisme_organisme", joinColumns = @JoinColumn(name = "mecanisme_id"))
    @Column(name = "referentiel_id", length = 36)
    private Set<String> organismeIds = new LinkedHashSet<>();
}

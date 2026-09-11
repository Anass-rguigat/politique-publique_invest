package ma.gov.invest.pfe.parcours.scenario.entity;

import ma.gov.invest.pfe.parcours.activity.entity.Activity;
import ma.gov.invest.pfe.parcours.landtype.entity.LandType;
import ma.gov.invest.pfe.parcours.nationality.entity.Nationality;
import ma.gov.invest.pfe.parcours.project.entity.InvestmentProject;
import ma.gov.invest.pfe.parcours.sector.entity.Sector;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
        name = "scenarios",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_scenario_key",
                columnNames = {"activity_id", "investment_project_id", "land_type_id", "nationality_id"}))
public class Scenario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "excel_code", nullable = false, length = 40)
    private String excelCode;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "sector_id")
    private Sector sector;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "activity_id")
    private Activity activity;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "investment_project_id")
    private InvestmentProject investmentProject;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "land_type_id")
    private LandType landType;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "nationality_id")
    private Nationality nationality;

    @Column(nullable = false)
    private boolean active = true;

    @OneToMany(mappedBy = "scenario", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("stepOrder ASC")
    private List<ScenarioAuthorization> steps = new ArrayList<>();

    @OneToMany(mappedBy = "scenario", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ScenarioLink> links = new ArrayList<>();

    public Long getId() {
        return id;
    }

    public String getExcelCode() {
        return excelCode;
    }

    public void setExcelCode(String excelCode) {
        this.excelCode = excelCode;
    }

    public Sector getSector() {
        return sector;
    }

    public void setSector(Sector sector) {
        this.sector = sector;
    }

    public Activity getActivity() {
        return activity;
    }

    public void setActivity(Activity activity) {
        this.activity = activity;
    }

    public InvestmentProject getInvestmentProject() {
        return investmentProject;
    }

    public void setInvestmentProject(InvestmentProject investmentProject) {
        this.investmentProject = investmentProject;
    }

    public LandType getLandType() {
        return landType;
    }

    public void setLandType(LandType landType) {
        this.landType = landType;
    }

    public Nationality getNationality() {
        return nationality;
    }

    public void setNationality(Nationality nationality) {
        this.nationality = nationality;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public List<ScenarioAuthorization> getSteps() {
        return steps;
    }

    public List<ScenarioLink> getLinks() {
        return links;
    }
}

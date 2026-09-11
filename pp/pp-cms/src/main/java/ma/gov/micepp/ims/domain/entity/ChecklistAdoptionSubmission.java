package ma.gov.micepp.ims.domain.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "checklist_adoption_submissions",
        indexes = {
            @Index(name = "ix_checklist_adoption_submissions_politique_publique_id", columnList = "politique_publique_id"),
            @Index(name = "ix_checklist_adoption_submissions_user_id", columnList = "user_id"),
            @Index(name = "ix_checklist_adoption_submissions_department_id", columnList = "department_id"),
            @Index(name = "ix_checklist_adoption_submissions_status", columnList = "status"),
            @Index(name = "ix_checklist_adoption_submissions_deleted_at", columnList = "deleted_at")
        })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ChecklistAdoptionSubmission extends CncppSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
}

package ma.gov.micepp.ims.admin.repository;

import java.util.List;
import java.util.Optional;
import ma.gov.micepp.ims.domain.entity.PolitiquePublique;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface PolitiquePubliqueRepository
        extends JpaRepository<PolitiquePublique, Integer>, JpaSpecificationExecutor<PolitiquePublique> {

    long countByDeletedAtIsNull();

    long countByDeletedAtIsNotNull();

    Optional<PolitiquePublique> findByDepartmentIdAndCanonicalKeyAndDeletedAtIsNull(
            Integer departmentId, String canonicalKey);

    List<PolitiquePublique> findByDepartmentIdAndDeletedAtIsNull(Integer departmentId);
}

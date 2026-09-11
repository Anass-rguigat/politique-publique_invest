package ma.gov.micepp.ims.department.repository;

import java.util.List;
import ma.gov.micepp.ims.domain.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DepartmentRepository extends JpaRepository<Department, Integer> {

    List<Department> findByArchivedFalseOrderByNameAsc();

    List<Department> findByArchivedTrueOrderByNameAsc();

    List<Department> findAllByOrderByNameAsc();

    long countByArchivedFalse();

    long countByArchivedTrue();
}

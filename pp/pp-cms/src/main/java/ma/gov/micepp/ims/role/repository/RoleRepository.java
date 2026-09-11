package ma.gov.micepp.ims.role.repository;

import java.util.List;
import ma.gov.micepp.ims.domain.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoleRepository extends JpaRepository<Role, Integer> {

    List<Role> findAllByOrderByIdAsc();
}

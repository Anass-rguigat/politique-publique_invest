package ma.gov.micepp.ims.user.repository;

import java.util.List;
import java.util.Optional;
import ma.gov.micepp.ims.domain.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, Integer> {

    Optional<User> findByUsername(String username);

    Optional<User> findByUsernameIgnoreCase(String username);

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByUsernameAndIdNot(String username, Integer id);

    boolean existsByEmailAndIdNot(String email, Integer id);

    long countByActiveTrue();

    @Query("""
            SELECT u.id FROM User u
            JOIN u.role r
            WHERE u.departmentId = :departmentId
              AND r.name = 'CREATOR'
              AND u.active = true
            """)
    List<Integer> findCreatorIdsByDepartment(@Param("departmentId") Integer departmentId);

    @Query("""
            SELECT u FROM User u
            JOIN u.role r
            WHERE u.departmentId = :departmentId
              AND u.active = true
              AND r.name = 'VALIDATOR'
            """)
    List<User> findActiveValidatorsByDepartment(@Param("departmentId") Integer departmentId);

    @Query("""
            SELECT u FROM User u
            JOIN u.role r
            WHERE u.active = true
              AND r.name = 'ADMIN'
            """)
    List<User> findActiveAdmins();

    @Query("""
            SELECT r.name, COUNT(u)
            FROM User u
            JOIN u.role r
            WHERE u.active = true
            GROUP BY r.name
            """)
    List<Object[]> countActiveUsersByRole();
}

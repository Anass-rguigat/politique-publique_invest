package ma.gov.invest.pfe.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import ma.gov.invest.pfe.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
}

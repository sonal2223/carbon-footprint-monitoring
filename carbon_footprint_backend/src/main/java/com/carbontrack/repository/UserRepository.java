package com.carbontrack.repository;

import com.carbontrack.entity.Gender;
import com.carbontrack.entity.User;
import com.carbontrack.entity.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByUsername(String username);

    boolean existsByEmail(String email);

    List<User> findByStatus(UserStatus status);

    long countByStatus(UserStatus status);

    long countByActiveTrue();

    long countByGenderAndStatus(Gender gender, UserStatus status);
}

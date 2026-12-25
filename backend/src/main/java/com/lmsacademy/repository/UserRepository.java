package com.lmsacademy.repository;

import com.lmsacademy.entity.User;
import com.lmsacademy.entity.RoleName;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByRole_Name(RoleName roleName);
}

package com.lmsacademy.repository;

import com.lmsacademy.entity.Role;
import com.lmsacademy.entity.RoleName;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Long> {
    Optional<Role> findByName(RoleName name);
}

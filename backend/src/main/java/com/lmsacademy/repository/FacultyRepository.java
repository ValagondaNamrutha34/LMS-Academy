package com.lmsacademy.repository;

import com.lmsacademy.entity.Faculty;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface FacultyRepository extends JpaRepository<Faculty, Long> {
    Optional<Faculty> findByUser_Id(Long userId);
    Optional<Faculty> findByUser_Email(String email);
}

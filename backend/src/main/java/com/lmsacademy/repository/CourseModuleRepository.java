package com.lmsacademy.repository;

import com.lmsacademy.entity.CourseModule;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CourseModuleRepository extends JpaRepository<CourseModule, Long> {
    List<CourseModule> findByCourse_IdOrderByOrderIndexAsc(Long courseId);
}

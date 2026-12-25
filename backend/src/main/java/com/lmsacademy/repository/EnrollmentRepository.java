package com.lmsacademy.repository;

import com.lmsacademy.entity.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    Optional<Enrollment> findByStudent_IdAndCourse_Id(Long studentId, Long courseId);
    boolean existsByStudent_IdAndCourse_Id(Long studentId, Long courseId);
    List<Enrollment> findByStudent_IdOrderByEnrolledAtDesc(Long studentId);
    List<Enrollment> findByCourse_IdOrderByEnrolledAtDesc(Long courseId);
    List<Enrollment> findByCourse_Faculty_IdOrderByEnrolledAtDesc(Long facultyId);
    long countByCourse_Id(Long courseId);
    long countByCompletedTrue();
}

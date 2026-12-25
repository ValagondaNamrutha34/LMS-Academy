package com.lmsacademy.repository;

import com.lmsacademy.entity.Exam;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExamRepository extends JpaRepository<Exam, Long> {
    List<Exam> findByCourse_Id(Long courseId);
    List<Exam> findByCourse_IdAndActiveTrue(Long courseId);
    List<Exam> findByCourse_Faculty_Id(Long facultyId);
    List<Exam> findByActiveTrue();
}

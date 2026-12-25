package com.lmsacademy.repository;

import com.lmsacademy.entity.ExamResult;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExamResultRepository extends JpaRepository<ExamResult, Long> {
    List<ExamResult> findByStudent_IdOrderByEvaluatedAtDesc(Long studentId);
    List<ExamResult> findByExam_IdOrderByEvaluatedAtDesc(Long examId);
    List<ExamResult> findByExam_Course_IdOrderByEvaluatedAtDesc(Long courseId);
    List<ExamResult> findByExam_Course_Faculty_IdOrderByEvaluatedAtDesc(Long facultyId);
    boolean existsByStudent_IdAndExam_Course_IdAndPassedTrue(Long studentId, Long courseId);
    List<ExamResult> findByStudent_IdAndExam_Course_IdOrderByPercentageDesc(Long studentId, Long courseId);
    long countByPassedTrue();
}

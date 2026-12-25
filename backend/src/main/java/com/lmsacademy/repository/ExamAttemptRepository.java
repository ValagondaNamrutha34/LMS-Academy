package com.lmsacademy.repository;

import com.lmsacademy.entity.ExamAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExamAttemptRepository extends JpaRepository<ExamAttempt, Long> {
    List<ExamAttempt> findByStudent_IdAndExam_IdOrderByStartedAtDesc(Long studentId, Long examId);
    List<ExamAttempt> findByStudent_IdOrderByStartedAtDesc(Long studentId);
}

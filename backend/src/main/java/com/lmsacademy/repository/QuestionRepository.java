package com.lmsacademy.repository;

import com.lmsacademy.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {
    List<Question> findByExam_IdOrderByIdAsc(Long examId);
    long countByExam_Id(Long examId);
}

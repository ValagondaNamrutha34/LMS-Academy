package com.lmsacademy.repository;

import com.lmsacademy.entity.LessonProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface LessonProgressRepository extends JpaRepository<LessonProgress, Long> {
    Optional<LessonProgress> findByStudent_IdAndLesson_Id(Long studentId, Long lessonId);
    List<LessonProgress> findByStudent_IdAndLesson_Module_Course_Id(Long studentId, Long courseId);
    long countByStudent_IdAndLesson_Module_Course_IdAndCompletedTrue(Long studentId, Long courseId);
}

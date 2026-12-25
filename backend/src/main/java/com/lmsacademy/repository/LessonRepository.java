package com.lmsacademy.repository;

import com.lmsacademy.entity.Lesson;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LessonRepository extends JpaRepository<Lesson, Long> {
    List<Lesson> findByModule_IdOrderByOrderIndexAsc(Long moduleId);
    long countByModule_Course_Id(Long courseId);
    List<Lesson> findByModule_Course_IdOrderByModule_OrderIndexAscOrderIndexAsc(Long courseId);
}

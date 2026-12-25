package com.lmsacademy.repository;

import com.lmsacademy.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByFaculty_Id(Long facultyId);
    List<Course> findByCategory_Id(Long categoryId);
    long countByCategory_Id(Long categoryId);

    @Query("SELECT c FROM Course c WHERE " +
           "(:publishedOnly = false OR c.published = true) AND " +
           "(:categoryId IS NULL OR c.category.id = :categoryId) AND " +
           "(:difficulty IS NULL OR LOWER(c.difficulty) = LOWER(:difficulty)) AND " +
           "(:search IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(c.description) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(c.category.name) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY c.id ASC")
    List<Course> searchCourses(@Param("search") String search,
                               @Param("categoryId") Long categoryId,
                               @Param("difficulty") String difficulty,
                               @Param("publishedOnly") boolean publishedOnly);
}

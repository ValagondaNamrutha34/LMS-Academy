package com.lmsacademy.controller;

import com.lmsacademy.dto.CourseDtos.*;
import com.lmsacademy.service.CourseService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/public")
public class PublicCourseController {

    private final CourseService courseService;

    public PublicCourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats() {
        return ResponseEntity.ok(courseService.getPublicPlatformStats());
    }

    @GetMapping("/categories")
    public ResponseEntity<List<CategoryDto>> categories() {
        return ResponseEntity.ok(courseService.getAllCategories());
    }

    @GetMapping("/courses")
    public ResponseEntity<List<CourseSummaryDto>> courses(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String difficulty) {
        return ResponseEntity.ok(courseService.searchCourses(search, categoryId, difficulty, true));
    }

    @GetMapping("/courses/{id}")
    public ResponseEntity<CourseDetailDto> courseDetail(@PathVariable Long id, Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(courseService.getCourseDetail(id, email));
    }
}

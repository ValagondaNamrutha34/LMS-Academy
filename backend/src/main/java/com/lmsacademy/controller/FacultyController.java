package com.lmsacademy.controller;

import com.lmsacademy.dto.AdminDtos.FacultyDashboardDto;
import com.lmsacademy.dto.CourseDtos.*;
import com.lmsacademy.service.CourseService;
import com.lmsacademy.service.FacultyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/faculty")
public class FacultyController {

    private final FacultyService facultyService;
    private final CourseService courseService;

    public FacultyController(FacultyService facultyService, CourseService courseService) {
        this.facultyService = facultyService;
        this.courseService = courseService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<FacultyDashboardDto> dashboard(Authentication auth) {
        return ResponseEntity.ok(facultyService.getDashboard(auth.getName()));
    }

    @GetMapping("/courses")
    public ResponseEntity<List<CourseSummaryDto>> myCourses(Authentication auth) {
        return ResponseEntity.ok(facultyService.getMyCourses(auth.getName()));
    }

    @GetMapping("/courses/{courseId}")
    public ResponseEntity<CourseDetailDto> courseDetail(@PathVariable Long courseId, Authentication auth) {
        return ResponseEntity.ok(courseService.getCourseDetail(courseId, auth.getName()));
    }

    @PostMapping("/courses")
    public ResponseEntity<CourseSummaryDto> createCourse(Authentication auth, @Valid @RequestBody CourseRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(facultyService.createCourseForFaculty(auth.getName(), req));
    }

    @PutMapping("/courses/{courseId}")
    public ResponseEntity<CourseSummaryDto> updateCourse(
            Authentication auth, @PathVariable Long courseId, @Valid @RequestBody CourseRequest req) {
        return ResponseEntity.ok(facultyService.updateFacultyCourse(auth.getName(), courseId, req));
    }

    @PostMapping("/courses/{courseId}/modules")
    public ResponseEntity<ModuleDto> addModule(
            Authentication auth, @PathVariable Long courseId, @Valid @RequestBody ModuleRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(facultyService.addModule(auth.getName(), courseId, req));
    }

    @PostMapping("/modules/{moduleId}/lessons")
    public ResponseEntity<LessonDto> addLesson(
            Authentication auth, @PathVariable Long moduleId, @Valid @RequestBody LessonRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(facultyService.addLesson(auth.getName(), moduleId, req));
    }

    @PutMapping("/lessons/{lessonId}")
    public ResponseEntity<LessonDto> updateLesson(
            Authentication auth, @PathVariable Long lessonId, @Valid @RequestBody LessonRequest req) {
        return ResponseEntity.ok(facultyService.updateLesson(auth.getName(), lessonId, req));
    }

    @DeleteMapping("/lessons/{lessonId}")
    public ResponseEntity<Void> deleteLesson(Authentication auth, @PathVariable Long lessonId) {
        facultyService.deleteLesson(auth.getName(), lessonId);
        return ResponseEntity.noContent().build();
    }
}

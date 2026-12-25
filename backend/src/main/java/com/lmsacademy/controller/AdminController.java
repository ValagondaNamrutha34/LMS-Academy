package com.lmsacademy.controller;

import com.lmsacademy.dto.AdminDtos.*;
import com.lmsacademy.dto.CourseDtos.*;
import com.lmsacademy.dto.ExamDtos.ExamResultDto;
import com.lmsacademy.service.AdminService;
import com.lmsacademy.service.CourseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;
    private final CourseService courseService;

    public AdminController(AdminService adminService, CourseService courseService) {
        this.adminService = adminService;
        this.courseService = courseService;
    }

    @GetMapping("/stats")
    public ResponseEntity<AdminStatsDto> stats() {
        return ResponseEntity.ok(adminService.getPlatformStats());
    }

    // Courses
    @GetMapping("/courses")
    public ResponseEntity<List<CourseSummaryDto>> courses(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String difficulty) {
        return ResponseEntity.ok(courseService.searchCourses(search, categoryId, difficulty, false));
    }

    @PostMapping("/courses")
    public ResponseEntity<CourseSummaryDto> createCourse(@Valid @RequestBody CourseRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(courseService.createCourse(req, null));
    }

    @PutMapping("/courses/{id}")
    public ResponseEntity<CourseSummaryDto> updateCourse(@PathVariable Long id, @Valid @RequestBody CourseRequest req) {
        return ResponseEntity.ok(courseService.updateCourse(id, req));
    }

    @DeleteMapping("/courses/{id}")
    public ResponseEntity<Void> deleteCourse(@PathVariable Long id) {
        courseService.deleteCourse(id);
        return ResponseEntity.noContent().build();
    }

    // Categories
    @GetMapping("/categories")
    public ResponseEntity<List<CategoryDto>> categories() {
        return ResponseEntity.ok(courseService.getAllCategories());
    }

    @PostMapping("/categories")
    public ResponseEntity<CategoryDto> createCategory(@Valid @RequestBody CategoryRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createCategory(req));
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<CategoryDto> updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryRequest req) {
        return ResponseEntity.ok(adminService.updateCategory(id, req));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        adminService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    // Faculty
    @GetMapping("/faculty")
    public ResponseEntity<List<FacultySummaryDto>> faculty() {
        return ResponseEntity.ok(adminService.getAllFaculty());
    }

    @PostMapping("/faculty")
    public ResponseEntity<FacultySummaryDto> createFaculty(@Valid @RequestBody CreateFacultyRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createFaculty(req));
    }

    @PutMapping("/faculty/{id}")
    public ResponseEntity<FacultySummaryDto> updateFaculty(@PathVariable Long id, @RequestBody UpdateFacultyRequest req) {
        return ResponseEntity.ok(adminService.updateFaculty(id, req));
    }

    // Students
    @GetMapping("/students")
    public ResponseEntity<List<StudentSummaryDto>> students() {
        return ResponseEntity.ok(adminService.getAllStudents());
    }

    @PatchMapping("/users/{userId}/status")
    public ResponseEntity<Map<String, Object>> toggleUserStatus(
            @PathVariable Long userId, @RequestBody Map<String, Boolean> body) {
        boolean active = Boolean.TRUE.equals(body.get("active"));
        adminService.toggleUserStatus(userId, active);
        return ResponseEntity.ok(Map.of("userId", userId, "active", active));
    }

    // Monitoring
    @GetMapping("/enrollments")
    public ResponseEntity<List<EnrollmentDto>> enrollments() {
        return ResponseEntity.ok(adminService.getAllEnrollments());
    }

    @GetMapping("/results")
    public ResponseEntity<List<ExamResultDto>> results() {
        return ResponseEntity.ok(adminService.getAllResults());
    }

    @GetMapping("/certificates")
    public ResponseEntity<List<CertificateDto>> certificates() {
        return ResponseEntity.ok(adminService.getAllCertificates());
    }
}

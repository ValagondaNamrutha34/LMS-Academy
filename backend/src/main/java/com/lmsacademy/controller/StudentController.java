package com.lmsacademy.controller;

import com.lmsacademy.dto.AdminDtos.StudentDashboardDto;
import com.lmsacademy.dto.CourseDtos.*;
import com.lmsacademy.dto.ExamDtos.*;
import com.lmsacademy.service.ExamService;
import com.lmsacademy.service.LearningService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/student")
public class StudentController {

    private final LearningService learningService;
    private final ExamService examService;

    public StudentController(LearningService learningService, ExamService examService) {
        this.learningService = learningService;
        this.examService = examService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<StudentDashboardDto> dashboard(Authentication auth) {
        return ResponseEntity.ok(learningService.getStudentDashboard(auth.getName()));
    }

    @GetMapping("/enrollments")
    public ResponseEntity<List<EnrollmentDto>> enrollments(Authentication auth) {
        return ResponseEntity.ok(learningService.getMyEnrollments(auth.getName()));
    }

    @PostMapping("/enroll/{courseId}")
    public ResponseEntity<EnrollmentDto> enroll(Authentication auth, @PathVariable Long courseId) {
        return ResponseEntity.ok(learningService.enroll(auth.getName(), courseId));
    }

    @GetMapping("/courses/{courseId}/learn")
    public ResponseEntity<CourseDetailDto> learnCourse(Authentication auth, @PathVariable Long courseId) {
        return ResponseEntity.ok(learningService.getEnrolledCourseContent(auth.getName(), courseId));
    }

    @PostMapping("/lessons/{lessonId}/progress")
    public ResponseEntity<ProgressToggleResponse> toggleProgress(
            Authentication auth,
            @PathVariable Long lessonId,
            @RequestBody(required = false) Map<String, Boolean> body) {
        boolean completed = body == null || Boolean.TRUE.equals(body.getOrDefault("completed", true));
        return ResponseEntity.ok(learningService.toggleLessonCompletion(auth.getName(), lessonId, completed));
    }

    @GetMapping("/exams")
    public ResponseEntity<List<ExamSummaryDto>> availableExams(Authentication auth) {
        return ResponseEntity.ok(examService.getAvailableExamsForStudent(auth.getName()));
    }

    @GetMapping("/results")
    public ResponseEntity<List<ExamResultDto>> myResults(Authentication auth) {
        return ResponseEntity.ok(examService.getStudentResults(auth.getName()));
    }
}

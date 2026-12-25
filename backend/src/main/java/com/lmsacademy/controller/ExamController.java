package com.lmsacademy.controller;

import com.lmsacademy.dto.ExamDtos.*;
import com.lmsacademy.service.ExamService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/exams")
public class ExamController {

    private final ExamService examService;

    public ExamController(ExamService examService) {
        this.examService = examService;
    }

    // Student endpoints
    @PostMapping("/take/{examId}")
    public ResponseEntity<ExamTakeDto> startExam(Authentication auth, @PathVariable Long examId) {
        return ResponseEntity.ok(examService.startExam(auth.getName(), examId));
    }

    @PostMapping("/submit/{examId}")
    public ResponseEntity<ExamResultDto> submitExam(
            Authentication auth, @PathVariable Long examId, @Valid @RequestBody ExamSubmitRequest req) {
        return ResponseEntity.ok(examService.submitExam(auth.getName(), examId, req));
    }

    // Faculty / Admin management endpoints
    @GetMapping("/manage")
    public ResponseEntity<List<ExamManageDto>> listManage(Authentication auth) {
        return ResponseEntity.ok(examService.getManageExamsForUser(auth.getName(), isAdmin(auth)));
    }

    @PostMapping("/manage")
    public ResponseEntity<ExamManageDto> createExam(Authentication auth, @Valid @RequestBody ExamRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(examService.createExam(auth.getName(), isAdmin(auth), req));
    }

    @DeleteMapping("/manage/{examId}")
    public ResponseEntity<Void> deleteExam(Authentication auth, @PathVariable Long examId) {
        examService.deleteExam(auth.getName(), isAdmin(auth), examId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/manage/{examId}/questions")
    public ResponseEntity<QuestionManageDto> addQuestion(
            Authentication auth, @PathVariable Long examId, @Valid @RequestBody QuestionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(examService.addQuestion(auth.getName(), isAdmin(auth), examId, req));
    }

    @DeleteMapping("/manage/questions/{questionId}")
    public ResponseEntity<Void> deleteQuestion(Authentication auth, @PathVariable Long questionId) {
        examService.deleteQuestion(auth.getName(), isAdmin(auth), questionId);
        return ResponseEntity.noContent().build();
    }

    private boolean isAdmin(Authentication auth) {
        return auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}

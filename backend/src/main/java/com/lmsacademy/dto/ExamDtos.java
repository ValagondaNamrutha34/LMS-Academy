package com.lmsacademy.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class ExamDtos {

    public record ExamSummaryDto(
            Long id,
            Long courseId,
            String courseTitle,
            String title,
            String description,
            int durationMinutes,
            int totalMarks,
            int passingMarks,
            int questionCount,
            boolean active,
            boolean attempted,
            Double bestScorePercent,
            Boolean passed
    ) {}

    public record QuestionStudentDto(
            Long id,
            String questionText,
            String optionA,
            String optionB,
            String optionC,
            String optionD,
            int marks
    ) {}

    public record QuestionManageDto(
            Long id,
            String questionText,
            String optionA,
            String optionB,
            String optionC,
            String optionD,
            String correctOption,
            int marks
    ) {}

    public record ExamTakeDto(
            Long id,
            Long courseId,
            String courseTitle,
            String title,
            String description,
            int durationMinutes,
            int totalMarks,
            int passingMarks,
            Long attemptId,
            LocalDateTime startedAt,
            List<QuestionStudentDto> questions
    ) {}

    public record ExamManageDto(
            Long id,
            Long courseId,
            String courseTitle,
            String title,
            String description,
            int durationMinutes,
            int totalMarks,
            int passingMarks,
            boolean active,
            List<QuestionManageDto> questions
    ) {}

    public record ExamRequest(
            @NotNull Long courseId,
            @NotBlank String title,
            String description,
            Integer durationMinutes,
            Integer passingMarks,
            Boolean active
    ) {}

    public record QuestionRequest(
            @NotBlank String questionText,
            @NotBlank String optionA,
            @NotBlank String optionB,
            @NotBlank String optionC,
            @NotBlank String optionD,
            @NotBlank String correctOption,
            Integer marks
    ) {}

    public record ExamSubmitRequest(
            @NotNull Long attemptId,
            @NotNull Map<String, String> answers
    ) {}

    public record ExamResultDto(
            Long id,
            Long attemptId,
            Long examId,
            String examTitle,
            Long courseId,
            String courseTitle,
            Long studentId,
            String studentName,
            String studentEmail,
            int totalMarks,
            int obtainedMarks,
            double percentage,
            int correctCount,
            int totalQuestions,
            boolean passed,
            LocalDateTime evaluatedAt
    ) {}
}

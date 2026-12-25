package com.lmsacademy.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.List;

public class CourseDtos {

    public record CategoryDto(Long id, String name, String description, String icon, long courseCount) {}

    public record CategoryRequest(@NotBlank String name, String description, String icon) {}

    public record LessonDto(
            Long id,
            Long moduleId,
            String title,
            String description,
            String videoUrl,
            String transcript,
            String notes,
            String duration,
            int orderIndex,
            boolean completed
    ) {}

    public record ModuleDto(
            Long id,
            String title,
            String description,
            int orderIndex,
            List<LessonDto> lessons
    ) {}

    public record CourseSummaryDto(
            Long id,
            String title,
            String description,
            String thumbnailUrl,
            Long categoryId,
            String categoryName,
            Long facultyId,
            String facultyName,
            String facultyDesignation,
            String difficulty,
            String duration,
            int moduleCount,
            int lessonCount,
            long enrollmentCount,
            boolean published
    ) {}

    public record CourseDetailDto(
            Long id,
            String title,
            String description,
            String thumbnailUrl,
            Long categoryId,
            String categoryName,
            Long facultyId,
            String facultyName,
            String facultyDesignation,
            String facultyDepartment,
            String facultyBio,
            String difficulty,
            String duration,
            List<String> objectives,
            List<String> syllabus,
            boolean published,
            long enrollmentCount,
            boolean enrolled,
            double completionPercent,
            List<ModuleDto> modules,
            List<ExamDtos.ExamSummaryDto> exams
    ) {}

    public record CourseRequest(
            @NotBlank String title,
            @NotBlank String description,
            String thumbnailUrl,
            @NotNull Long categoryId,
            Long facultyId,
            @NotBlank String difficulty,
            @NotBlank String duration,
            String objectives,
            String syllabus,
            Boolean published
    ) {}

    public record ModuleRequest(
            @NotBlank String title,
            String description,
            Integer orderIndex
    ) {}

    public record LessonRequest(
            @NotBlank String title,
            String description,
            String videoUrl,
            String transcript,
            String notes,
            String duration,
            Integer orderIndex
    ) {}

    public record EnrollmentDto(
            Long id,
            Long studentId,
            String studentName,
            String studentEmail,
            String enrollmentNumber,
            Long courseId,
            String courseTitle,
            String categoryName,
            String difficulty,
            String thumbnailUrl,
            String duration,
            String facultyName,
            LocalDateTime enrolledAt,
            double completionPercent,
            boolean completed,
            LocalDateTime completedAt
    ) {}

    public record ProgressToggleResponse(
            Long lessonId,
            boolean completed,
            double courseCompletionPercent,
            boolean courseCompleted,
            long completedLessons,
            long totalLessons
    ) {}
}

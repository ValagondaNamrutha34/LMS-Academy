package com.lmsacademy.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class AdminDtos {

    public record AdminStatsDto(
            long totalStudents,
            long totalFaculty,
            long totalCourses,
            long totalCategories,
            long totalEnrollments,
            long completedEnrollments,
            long totalExams,
            long totalExamAttempts,
            long passedExams,
            long totalCertificates,
            Map<String, Long> coursesByCategory,
            Map<String, Long> enrollmentsByCategory
    ) {}

    public record FacultySummaryDto(
            Long id,
            Long userId,
            String fullName,
            String email,
            String phone,
            String department,
            String designation,
            String expertise,
            String bio,
            boolean active,
            int assignedCourses,
            LocalDateTime createdAt
    ) {}

    public record CreateFacultyRequest(
            @NotBlank String fullName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6) String password,
            String phone,
            @NotBlank String department,
            String designation,
            String expertise,
            String bio
    ) {}

    public record UpdateFacultyRequest(
            String fullName,
            String phone,
            String department,
            String designation,
            String expertise,
            String bio,
            Boolean active
    ) {}

    public record StudentSummaryDto(
            Long id,
            Long userId,
            String fullName,
            String email,
            String phone,
            String enrollmentNumber,
            String educationLevel,
            boolean active,
            int enrolledCourses,
            int completedCourses,
            int certificatesEarned,
            LocalDate joinedDate
    ) {}

    public record CertificateDto(
            Long id,
            String certificateCode,
            Long studentId,
            String studentName,
            String studentEmail,
            Long courseId,
            String courseTitle,
            String categoryName,
            String facultyName,
            LocalDate issuedDate,
            double finalScorePercent
    ) {}

    public record StudentDashboardDto(
            int enrolledCount,
            int completedCount,
            int inProgressCount,
            int examsTaken,
            int examsPassed,
            int certificatesCount,
            double averageProgress,
            List<CourseDtos.EnrollmentDto> enrollments,
            List<ExamDtos.ExamResultDto> recentResults,
            List<CertificateDto> certificates
    ) {}

    public record FacultyDashboardDto(
            int assignedCourses,
            int totalStudents,
            int totalExams,
            int totalSubmissions,
            double passRate,
            List<CourseDtos.CourseSummaryDto> courses,
            List<CourseDtos.EnrollmentDto> recentEnrollments,
            List<ExamDtos.ExamResultDto> recentResults
    ) {}
}

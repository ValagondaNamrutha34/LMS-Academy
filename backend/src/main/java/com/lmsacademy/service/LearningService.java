package com.lmsacademy.service;

import com.lmsacademy.dto.AdminDtos.*;
import com.lmsacademy.dto.CourseDtos.*;
import com.lmsacademy.dto.ExamDtos.*;
import com.lmsacademy.entity.*;
import com.lmsacademy.exception.BadRequestException;
import com.lmsacademy.exception.ResourceNotFoundException;
import com.lmsacademy.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class LearningService {

    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final LessonRepository lessonRepository;
    private final LessonProgressRepository progressRepository;
    private final ExamResultRepository examResultRepository;
    private final CertificateRepository certificateRepository;
    private final CourseService courseService;

    public LearningService(StudentRepository studentRepository,
                           CourseRepository courseRepository,
                           EnrollmentRepository enrollmentRepository,
                           LessonRepository lessonRepository,
                           LessonProgressRepository progressRepository,
                           ExamResultRepository examResultRepository,
                           CertificateRepository certificateRepository,
                           CourseService courseService) {
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.lessonRepository = lessonRepository;
        this.progressRepository = progressRepository;
        this.examResultRepository = examResultRepository;
        this.certificateRepository = certificateRepository;
        this.courseService = courseService;
    }

    public Student getStudentByEmail(String email) {
        return studentRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));
    }

    @Transactional
    public EnrollmentDto enroll(String email, Long courseId) {
        Student student = getStudentByEmail(email);
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        if (enrollmentRepository.existsByStudent_IdAndCourse_Id(student.getId(), courseId)) {
            throw new BadRequestException("You are already enrolled in this course");
        }

        Enrollment e = new Enrollment();
        e.setStudent(student);
        e.setCourse(course);
        e.setEnrolledAt(LocalDateTime.now());
        e.setCompletionPercent(0.0);
        e.setCompleted(false);
        e = enrollmentRepository.save(e);
        return courseService.toEnrollmentDto(e);
    }

    @Transactional(readOnly = true)
    public List<EnrollmentDto> getMyEnrollments(String email) {
        Student student = getStudentByEmail(email);
        return enrollmentRepository.findByStudent_IdOrderByEnrolledAtDesc(student.getId())
                .stream().map(courseService::toEnrollmentDto).toList();
    }

    @Transactional(readOnly = true)
    public CourseDetailDto getEnrolledCourseContent(String email, Long courseId) {
        Student student = getStudentByEmail(email);
        if (!enrollmentRepository.existsByStudent_IdAndCourse_Id(student.getId(), courseId)) {
            throw new BadRequestException("Please enroll in this course first to access its learning content");
        }
        return courseService.getCourseDetail(courseId, email);
    }

    @Transactional
    public ProgressToggleResponse toggleLessonCompletion(String email, Long lessonId, boolean completed) {
        Student student = getStudentByEmail(email);
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found"));

        Long courseId = lesson.getModule().getCourse().getId();
        Enrollment enrollment = enrollmentRepository.findByStudent_IdAndCourse_Id(student.getId(), courseId)
                .orElseThrow(() -> new BadRequestException("You must be enrolled in this course to track progress"));

        LessonProgress progress = progressRepository.findByStudent_IdAndLesson_Id(student.getId(), lessonId)
                .orElseGet(() -> {
                    LessonProgress lp = new LessonProgress();
                    lp.setStudent(student);
                    lp.setLesson(lesson);
                    return lp;
                });

        progress.setCompleted(completed);
        progress.setCompletedAt(completed ? LocalDateTime.now() : null);
        progressRepository.save(progress);

        long totalLessons = lessonRepository.countByModule_Course_Id(courseId);
        long completedLessons = progressRepository.countByStudent_IdAndLesson_Module_Course_IdAndCompletedTrue(
                student.getId(), courseId);

        double pct = totalLessons == 0 ? 0.0 : Math.round((completedLessons * 1000.0) / totalLessons) / 10.0;
        enrollment.setCompletionPercent(pct);
        boolean courseDone = totalLessons > 0 && completedLessons >= totalLessons;
        enrollment.setCompleted(courseDone);
        if (courseDone && enrollment.getCompletedAt() == null) {
            enrollment.setCompletedAt(LocalDateTime.now());
        } else if (!courseDone) {
            enrollment.setCompletedAt(null);
        }
        enrollmentRepository.save(enrollment);

        return new ProgressToggleResponse(lessonId, completed, pct, courseDone, completedLessons, totalLessons);
    }

    @Transactional(readOnly = true)
    public StudentDashboardDto getStudentDashboard(String email) {
        Student student = getStudentByEmail(email);
        List<EnrollmentDto> enrollments = enrollmentRepository.findByStudent_IdOrderByEnrolledAtDesc(student.getId())
                .stream().map(courseService::toEnrollmentDto).toList();
        List<ExamResultDto> results = examResultRepository.findByStudent_IdOrderByEvaluatedAtDesc(student.getId())
                .stream().map(ExamService::toResultDto).toList();
        List<CertificateDto> certs = certificateRepository.findByStudent_IdOrderByIssuedDateDesc(student.getId())
                .stream().map(CertificateService::toDto).toList();

        int enrolledCount = enrollments.size();
        int completedCount = (int) enrollments.stream().filter(EnrollmentDto::completed).count();
        int inProgressCount = enrolledCount - completedCount;
        int examsTaken = results.size();
        int examsPassed = (int) results.stream().filter(ExamResultDto::passed).count();
        double avgProgress = enrolledCount == 0 ? 0.0 :
                Math.round(enrollments.stream().mapToDouble(EnrollmentDto::completionPercent).average().orElse(0.0) * 10.0) / 10.0;

        return new StudentDashboardDto(
                enrolledCount,
                completedCount,
                inProgressCount,
                examsTaken,
                examsPassed,
                certs.size(),
                avgProgress,
                enrollments,
                results.stream().limit(10).toList(),
                certs
        );
    }
}

package com.lmsacademy.service;

import com.lmsacademy.dto.AdminDtos.FacultyDashboardDto;
import com.lmsacademy.dto.CourseDtos.*;
import com.lmsacademy.dto.ExamDtos.ExamResultDto;
import com.lmsacademy.entity.*;
import com.lmsacademy.exception.BadRequestException;
import com.lmsacademy.exception.ResourceNotFoundException;
import com.lmsacademy.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FacultyService {

    private final FacultyRepository facultyRepository;
    private final CourseRepository courseRepository;
    private final CourseModuleRepository moduleRepository;
    private final LessonRepository lessonRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final ExamRepository examRepository;
    private final ExamResultRepository examResultRepository;
    private final CourseService courseService;

    public FacultyService(FacultyRepository facultyRepository,
                          CourseRepository courseRepository,
                          CourseModuleRepository moduleRepository,
                          LessonRepository lessonRepository,
                          EnrollmentRepository enrollmentRepository,
                          ExamRepository examRepository,
                          ExamResultRepository examResultRepository,
                          CourseService courseService) {
        this.facultyRepository = facultyRepository;
        this.courseRepository = courseRepository;
        this.moduleRepository = moduleRepository;
        this.lessonRepository = lessonRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.examRepository = examRepository;
        this.examResultRepository = examResultRepository;
        this.courseService = courseService;
    }

    public Faculty getFacultyByEmail(String email) {
        return facultyRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty profile not found"));
    }

    @Transactional(readOnly = true)
    public FacultyDashboardDto getDashboard(String email) {
        Faculty faculty = getFacultyByEmail(email);
        List<Course> assigned = courseRepository.findByFaculty_Id(faculty.getId());
        List<CourseSummaryDto> courseDtos = assigned.stream().map(courseService::toSummaryDto).toList();
        List<EnrollmentDto> enrollments = enrollmentRepository.findByCourse_Faculty_IdOrderByEnrolledAtDesc(faculty.getId())
                .stream().map(courseService::toEnrollmentDto).toList();
        List<ExamResultDto> results = examResultRepository.findByExam_Course_Faculty_IdOrderByEvaluatedAtDesc(faculty.getId())
                .stream().map(ExamService::toResultDto).toList();
        int totalExams = examRepository.findByCourse_Faculty_Id(faculty.getId()).size();
        long uniqueStudents = enrollments.stream().map(EnrollmentDto::studentId).distinct().count();
        long passed = results.stream().filter(ExamResultDto::passed).count();
        double passRate = results.isEmpty() ? 0.0 : Math.round((passed * 1000.0) / results.size()) / 10.0;

        return new FacultyDashboardDto(
                assigned.size(),
                (int) uniqueStudents,
                totalExams,
                results.size(),
                passRate,
                courseDtos,
                enrollments,
                results
        );
    }

    @Transactional(readOnly = true)
    public List<CourseSummaryDto> getMyCourses(String email) {
        Faculty faculty = getFacultyByEmail(email);
        return courseRepository.findByFaculty_Id(faculty.getId()).stream()
                .map(courseService::toSummaryDto).toList();
    }

    @Transactional
    public CourseSummaryDto createCourseForFaculty(String email, CourseRequest req) {
        Faculty faculty = getFacultyByEmail(email);
        return courseService.createCourse(req, faculty);
    }

    @Transactional
    public CourseSummaryDto updateFacultyCourse(String email, Long courseId, CourseRequest req) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));
        verifyOwnership(email, course);
        return courseService.updateCourse(courseId, req);
    }

    @Transactional
    public ModuleDto addModule(String email, Long courseId, ModuleRequest req) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));
        verifyOwnership(email, course);
        return courseService.addModule(courseId, req);
    }

    @Transactional
    public LessonDto addLesson(String email, Long moduleId, LessonRequest req) {
        CourseModule m = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Module not found"));
        verifyOwnership(email, m.getCourse());
        return courseService.addLesson(moduleId, req);
    }

    @Transactional
    public LessonDto updateLesson(String email, Long lessonId, LessonRequest req) {
        Lesson l = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found"));
        verifyOwnership(email, l.getModule().getCourse());
        return courseService.updateLesson(lessonId, req);
    }

    @Transactional
    public void deleteLesson(String email, Long lessonId) {
        Lesson l = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found"));
        verifyOwnership(email, l.getModule().getCourse());
        courseService.deleteLesson(lessonId);
    }

    private void verifyOwnership(String email, Course course) {
        Faculty faculty = getFacultyByEmail(email);
        if (course.getFaculty() == null || !course.getFaculty().getId().equals(faculty.getId())) {
            throw new BadRequestException("You can only manage courses assigned to you");
        }
    }
}

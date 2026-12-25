package com.lmsacademy.service;

import com.lmsacademy.dto.CourseDtos.*;
import com.lmsacademy.dto.ExamDtos;
import com.lmsacademy.entity.*;
import com.lmsacademy.exception.BadRequestException;
import com.lmsacademy.exception.ResourceNotFoundException;
import com.lmsacademy.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final CategoryRepository categoryRepository;
    private final FacultyRepository facultyRepository;
    private final CourseModuleRepository moduleRepository;
    private final LessonRepository lessonRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final LessonProgressRepository lessonProgressRepository;
    private final ExamRepository examRepository;
    private final ExamResultRepository examResultRepository;
    private final StudentRepository studentRepository;

    public CourseService(CourseRepository courseRepository,
                         CategoryRepository categoryRepository,
                         FacultyRepository facultyRepository,
                         CourseModuleRepository moduleRepository,
                         LessonRepository lessonRepository,
                         EnrollmentRepository enrollmentRepository,
                         LessonProgressRepository lessonProgressRepository,
                         ExamRepository examRepository,
                         ExamResultRepository examResultRepository,
                         StudentRepository studentRepository) {
        this.courseRepository = courseRepository;
        this.categoryRepository = categoryRepository;
        this.facultyRepository = facultyRepository;
        this.moduleRepository = moduleRepository;
        this.lessonRepository = lessonRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.lessonProgressRepository = lessonProgressRepository;
        this.examRepository = examRepository;
        this.examResultRepository = examResultRepository;
        this.studentRepository = studentRepository;
    }

    public List<CategoryDto> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(c -> new CategoryDto(
                        c.getId(),
                        c.getName(),
                        c.getDescription(),
                        c.getIcon(),
                        courseRepository.countByCategory_Id(c.getId())
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CourseSummaryDto> searchCourses(String search, Long categoryId, String difficulty, boolean publishedOnly) {
        String s = (search == null || search.isBlank()) ? null : search.trim();
        String d = (difficulty == null || difficulty.isBlank() || difficulty.equalsIgnoreCase("ALL")) ? null : difficulty.trim();
        return courseRepository.searchCourses(s, categoryId, d, publishedOnly).stream()
                .map(this::toSummaryDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public CourseDetailDto getCourseDetail(Long courseId, String userEmail) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        boolean enrolled = false;
        double completionPercent = 0.0;
        Set<Long> completedLessonIds = new HashSet<>();
        Student student = null;

        if (userEmail != null) {
            student = studentRepository.findByUser_Email(userEmail).orElse(null);
            if (student != null) {
                Optional<Enrollment> optEnroll = enrollmentRepository.findByStudent_IdAndCourse_Id(student.getId(), courseId);
                if (optEnroll.isPresent()) {
                    enrolled = true;
                    completionPercent = optEnroll.get().getCompletionPercent();
                    completedLessonIds = lessonProgressRepository
                            .findByStudent_IdAndLesson_Module_Course_Id(student.getId(), courseId)
                            .stream()
                            .filter(LessonProgress::isCompleted)
                            .map(lp -> lp.getLesson().getId())
                            .collect(Collectors.toSet());
                }
            }
        }

        final boolean isEnrolled = enrolled;
        final Set<Long> doneIds = completedLessonIds;
        List<ModuleDto> moduleDtos = moduleRepository.findByCourse_IdOrderByOrderIndexAsc(courseId).stream()
                .map(m -> new ModuleDto(
                        m.getId(),
                        m.getTitle(),
                        m.getDescription(),
                        m.getOrderIndex(),
                        lessonRepository.findByModule_IdOrderByOrderIndexAsc(m.getId()).stream()
                                .map(l -> new LessonDto(
                                        l.getId(),
                                        m.getId(),
                                        l.getTitle(),
                                        l.getDescription(),
                                        l.getVideoUrl(),
                                        isEnrolled || userEmail != null ? l.getTranscript() : null,
                                        isEnrolled || userEmail != null ? l.getNotes() : null,
                                        l.getDuration(),
                                        l.getOrderIndex(),
                                        doneIds.contains(l.getId())
                                ))
                                .toList()
                ))
                .toList();

        final Student currentStudent = student;
        List<ExamDtos.ExamSummaryDto> examDtos = examRepository.findByCourse_IdAndActiveTrue(courseId).stream()
                .map(e -> {
                    boolean attempted = false;
                    Double bestScore = null;
                    Boolean passed = null;
                    if (currentStudent != null) {
                        List<ExamResult> results = examResultRepository.findByStudent_IdAndExam_Course_IdOrderByPercentageDesc(
                                currentStudent.getId(), courseId).stream()
                                .filter(r -> r.getExam().getId().equals(e.getId())).toList();
                        if (!results.isEmpty()) {
                            attempted = true;
                            bestScore = results.get(0).getPercentage();
                            passed = results.stream().anyMatch(ExamResult::isPassed);
                        }
                    }
                    return new ExamDtos.ExamSummaryDto(
                            e.getId(),
                            courseId,
                            course.getTitle(),
                            e.getTitle(),
                            e.getDescription(),
                            e.getDurationMinutes(),
                            e.getTotalMarks(),
                            e.getPassingMarks(),
                            e.getQuestions().size(),
                            e.isActive(),
                            attempted,
                            bestScore,
                            passed
                    );
                })
                .toList();

        Faculty f = course.getFaculty();
        return new CourseDetailDto(
                course.getId(),
                course.getTitle(),
                course.getDescription(),
                course.getThumbnailUrl(),
                course.getCategory().getId(),
                course.getCategory().getName(),
                f != null ? f.getId() : null,
                f != null ? f.getUser().getFullName() : "LMS Faculty",
                f != null ? f.getDesignation() : "Instructor",
                f != null ? f.getDepartment() : "",
                f != null ? f.getBio() : "",
                course.getDifficulty(),
                course.getDuration(),
                splitLines(course.getObjectives()),
                splitLines(course.getSyllabus()),
                course.isPublished(),
                enrollmentRepository.countByCourse_Id(courseId),
                enrolled,
                completionPercent,
                moduleDtos,
                examDtos
        );
    }

    @Transactional
    public CourseSummaryDto createCourse(CourseRequest req, Faculty forcedFaculty) {
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        Faculty faculty = forcedFaculty;
        if (faculty == null && req.facultyId() != null) {
            faculty = facultyRepository.findById(req.facultyId())
                    .orElseThrow(() -> new ResourceNotFoundException("Faculty not found"));
        }

        Course course = new Course();
        course.setTitle(req.title().trim());
        course.setDescription(req.description().trim());
        course.setThumbnailUrl(req.thumbnailUrl());
        course.setCategory(category);
        course.setFaculty(faculty);
        course.setDifficulty(req.difficulty());
        course.setDuration(req.duration());
        course.setObjectives(req.objectives());
        course.setSyllabus(req.syllabus());
        course.setPublished(req.published() == null || req.published());
        course = courseRepository.save(course);
        return toSummaryDto(course);
    }

    @Transactional
    public CourseSummaryDto updateCourse(Long courseId, CourseRequest req) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        course.setTitle(req.title().trim());
        course.setDescription(req.description().trim());
        course.setThumbnailUrl(req.thumbnailUrl());
        course.setCategory(category);
        if (req.facultyId() != null) {
            Faculty faculty = facultyRepository.findById(req.facultyId())
                    .orElseThrow(() -> new ResourceNotFoundException("Faculty not found"));
            course.setFaculty(faculty);
        }
        course.setDifficulty(req.difficulty());
        course.setDuration(req.duration());
        course.setObjectives(req.objectives());
        course.setSyllabus(req.syllabus());
        if (req.published() != null) {
            course.setPublished(req.published());
        }
        course = courseRepository.save(course);
        return toSummaryDto(course);
    }

    @Transactional
    public void deleteCourse(Long courseId) {
        if (!courseRepository.existsById(courseId)) {
            throw new ResourceNotFoundException("Course not found");
        }
        courseRepository.deleteById(courseId);
    }

    @Transactional
    public ModuleDto addModule(Long courseId, ModuleRequest req) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));
        int nextIdx = req.orderIndex() != null ? req.orderIndex() :
                moduleRepository.findByCourse_IdOrderByOrderIndexAsc(courseId).size() + 1;
        CourseModule m = new CourseModule();
        m.setCourse(course);
        m.setTitle(req.title().trim());
        m.setDescription(req.description());
        m.setOrderIndex(nextIdx);
        m = moduleRepository.save(m);
        return new ModuleDto(m.getId(), m.getTitle(), m.getDescription(), m.getOrderIndex(), List.of());
    }

    @Transactional
    public void deleteModule(Long moduleId) {
        moduleRepository.deleteById(moduleId);
    }

    @Transactional
    public LessonDto addLesson(Long moduleId, LessonRequest req) {
        CourseModule m = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Module not found"));
        int nextIdx = req.orderIndex() != null ? req.orderIndex() :
                lessonRepository.findByModule_IdOrderByOrderIndexAsc(moduleId).size() + 1;
        Lesson l = new Lesson();
        l.setModule(m);
        l.setTitle(req.title().trim());
        l.setDescription(req.description());
        l.setVideoUrl(normalizeVideoUrl(req.videoUrl()));
        l.setTranscript(req.transcript());
        l.setNotes(req.notes());
        l.setDuration(req.duration() != null && !req.duration().isBlank() ? req.duration() : "15 min");
        l.setOrderIndex(nextIdx);
        l = lessonRepository.save(l);
        return new LessonDto(l.getId(), m.getId(), l.getTitle(), l.getDescription(),
                l.getVideoUrl(), l.getTranscript(), l.getNotes(), l.getDuration(), l.getOrderIndex(), false);
    }

    @Transactional
    public LessonDto updateLesson(Long lessonId, LessonRequest req) {
        Lesson l = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found"));
        l.setTitle(req.title().trim());
        l.setDescription(req.description());
        l.setVideoUrl(normalizeVideoUrl(req.videoUrl()));
        l.setTranscript(req.transcript());
        l.setNotes(req.notes());
        if (req.duration() != null && !req.duration().isBlank()) l.setDuration(req.duration());
        if (req.orderIndex() != null) l.setOrderIndex(req.orderIndex());
        l = lessonRepository.save(l);
        return new LessonDto(l.getId(), l.getModule().getId(), l.getTitle(), l.getDescription(),
                l.getVideoUrl(), l.getTranscript(), l.getNotes(), l.getDuration(), l.getOrderIndex(), false);
    }

    @Transactional
    public void deleteLesson(Long lessonId) {
        lessonRepository.deleteById(lessonId);
    }

    public CourseSummaryDto toSummaryDto(Course c) {
        Faculty f = c.getFaculty();
        int moduleCount = c.getModules() != null ? c.getModules().size() : 0;
        int lessonCount = (int) lessonRepository.countByModule_Course_Id(c.getId());
        return new CourseSummaryDto(
                c.getId(),
                c.getTitle(),
                c.getDescription(),
                c.getThumbnailUrl(),
                c.getCategory().getId(),
                c.getCategory().getName(),
                f != null ? f.getId() : null,
                f != null ? f.getUser().getFullName() : "LMS Faculty",
                f != null ? f.getDesignation() : "Instructor",
                c.getDifficulty(),
                c.getDuration(),
                moduleCount,
                lessonCount,
                enrollmentRepository.countByCourse_Id(c.getId()),
                c.isPublished()
        );
    }

    private List<String> splitLines(String text) {
        if (text == null || text.isBlank()) return List.of();
        return Arrays.stream(text.split("\\r?\\n"))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }

    public static String normalizeVideoUrl(String url) {
        if (url == null || url.isBlank()) return null;
        String trimmed = url.trim();
        if (trimmed.contains("youtube.com/watch?v=")) {
            int idx = trimmed.indexOf("v=") + 2;
            String id = trimmed.substring(idx);
            int amp = id.indexOf('&');
            if (amp != -1) id = id.substring(0, amp);
            return "https://www.youtube.com/embed/" + id;
        }
        if (trimmed.contains("youtu.be/")) {
            int idx = trimmed.indexOf("youtu.be/") + 9;
            String id = trimmed.substring(idx);
            int q = id.indexOf('?');
            if (q != -1) id = id.substring(0, q);
            return "https://www.youtube.com/embed/" + id;
        }
        return trimmed;
    }

    public EnrollmentDto toEnrollmentDto(Enrollment e) {
        Course c = e.getCourse();
        Student s = e.getStudent();
        return new EnrollmentDto(
                e.getId(),
                s.getId(),
                s.getUser().getFullName(),
                s.getUser().getEmail(),
                s.getEnrollmentNumber(),
                c.getId(),
                c.getTitle(),
                c.getCategory().getName(),
                c.getDifficulty(),
                c.getThumbnailUrl(),
                c.getDuration(),
                c.getFaculty() != null ? c.getFaculty().getUser().getFullName() : "LMS Faculty",
                e.getEnrolledAt(),
                e.getCompletionPercent(),
                e.isCompleted(),
                e.getCompletedAt()
        );
    }

    public Map<String, Object> getPublicPlatformStats() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalCourses", courseRepository.count());
        stats.put("totalCategories", categoryRepository.count());
        stats.put("totalStudents", studentRepository.count());
        stats.put("totalFaculty", facultyRepository.count());
        stats.put("totalEnrollments", enrollmentRepository.count());
        stats.put("totalExams", examRepository.count());
        return stats;
    }
}

package com.lmsacademy.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lmsacademy.dto.ExamDtos.*;
import com.lmsacademy.entity.*;
import com.lmsacademy.exception.BadRequestException;
import com.lmsacademy.exception.ResourceNotFoundException;
import com.lmsacademy.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class ExamService {

    private final ExamRepository examRepository;
    private final QuestionRepository questionRepository;
    private final ExamAttemptRepository attemptRepository;
    private final ExamResultRepository resultRepository;
    private final CourseRepository courseRepository;
    private final StudentRepository studentRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final FacultyRepository facultyRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public ExamService(ExamRepository examRepository,
                       QuestionRepository questionRepository,
                       ExamAttemptRepository attemptRepository,
                       ExamResultRepository resultRepository,
                       CourseRepository courseRepository,
                       StudentRepository studentRepository,
                       EnrollmentRepository enrollmentRepository,
                       FacultyRepository facultyRepository) {
        this.examRepository = examRepository;
        this.questionRepository = questionRepository;
        this.attemptRepository = attemptRepository;
        this.resultRepository = resultRepository;
        this.courseRepository = courseRepository;
        this.studentRepository = studentRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.facultyRepository = facultyRepository;
    }

    @Transactional(readOnly = true)
    public List<ExamSummaryDto> getAvailableExamsForStudent(String email) {
        Student student = studentRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));

        List<Long> enrolledCourseIds = enrollmentRepository.findByStudent_IdOrderByEnrolledAtDesc(student.getId())
                .stream().map(e -> e.getCourse().getId()).toList();

        List<ExamResult> allResults = resultRepository.findByStudent_IdOrderByEvaluatedAtDesc(student.getId());

        return enrolledCourseIds.stream()
                .flatMap(cid -> examRepository.findByCourse_IdAndActiveTrue(cid).stream())
                .map(e -> {
                    List<ExamResult> examRes = allResults.stream()
                            .filter(r -> r.getExam().getId().equals(e.getId())).toList();
                    boolean attempted = !examRes.isEmpty();
                    Double bestScore = attempted ? examRes.stream().mapToDouble(ExamResult::getPercentage).max().orElse(0.0) : null;
                    Boolean passed = attempted ? examRes.stream().anyMatch(ExamResult::isPassed) : null;
                    return new ExamSummaryDto(
                            e.getId(), e.getCourse().getId(), e.getCourse().getTitle(),
                            e.getTitle(), e.getDescription(), e.getDurationMinutes(),
                            e.getTotalMarks(), e.getPassingMarks(), e.getQuestions().size(),
                            e.isActive(), attempted, bestScore, passed
                    );
                })
                .toList();
    }

    @Transactional
    public ExamTakeDto startExam(String email, Long examId) {
        Student student = studentRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found"));

        if (!exam.isActive()) {
            throw new BadRequestException("This exam is currently inactive");
        }
        if (!enrollmentRepository.existsByStudent_IdAndCourse_Id(student.getId(), exam.getCourse().getId())) {
            throw new BadRequestException("You must enroll in the course before taking its exam");
        }

        List<Question> questions = questionRepository.findByExam_IdOrderByIdAsc(examId);
        if (questions.isEmpty()) {
            throw new BadRequestException("This exam does not have any questions yet");
        }

        ExamAttempt attempt = new ExamAttempt();
        attempt.setStudent(student);
        attempt.setExam(exam);
        attempt.setStartedAt(LocalDateTime.now());
        attempt.setSubmitted(false);
        attempt = attemptRepository.save(attempt);

        List<QuestionStudentDto> qDtos = questions.stream()
                .map(q -> new QuestionStudentDto(q.getId(), q.getQuestionText(),
                        q.getOptionA(), q.getOptionB(), q.getOptionC(), q.getOptionD(), q.getMarks()))
                .toList();

        return new ExamTakeDto(
                exam.getId(), exam.getCourse().getId(), exam.getCourse().getTitle(),
                exam.getTitle(), exam.getDescription(), exam.getDurationMinutes(),
                exam.getTotalMarks(), exam.getPassingMarks(),
                attempt.getId(), attempt.getStartedAt(), qDtos
        );
    }

    @Transactional
    public ExamResultDto submitExam(String email, Long examId, ExamSubmitRequest request) {
        Student student = studentRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));
        ExamAttempt attempt = attemptRepository.findById(request.attemptId())
                .orElseThrow(() -> new ResourceNotFoundException("Exam attempt not found"));

        if (!attempt.getStudent().getId().equals(student.getId()) || !attempt.getExam().getId().equals(examId)) {
            throw new BadRequestException("Invalid exam attempt");
        }
        if (attempt.isSubmitted()) {
            throw new BadRequestException("This exam attempt has already been submitted");
        }

        Exam exam = attempt.getExam();
        List<Question> questions = questionRepository.findByExam_IdOrderByIdAsc(examId);

        int totalMarks = 0;
        int obtainedMarks = 0;
        int correctCount = 0;
        Map<String, String> answers = request.answers() != null ? request.answers() : Map.of();

        for (Question q : questions) {
            totalMarks += q.getMarks();
            String selected = answers.get(String.valueOf(q.getId()));
            if (selected != null && selected.equalsIgnoreCase(q.getCorrectOption())) {
                obtainedMarks += q.getMarks();
                correctCount++;
            }
        }

        double percentage = totalMarks == 0 ? 0.0 : Math.round((obtainedMarks * 1000.0) / totalMarks) / 10.0;
        int passingMarks = exam.getPassingMarks() > 0 && exam.getPassingMarks() <= totalMarks
                ? exam.getPassingMarks()
                : (int) Math.ceil(totalMarks * 0.5);
        boolean passed = obtainedMarks >= passingMarks;

        attempt.setSubmitted(true);
        attempt.setSubmittedAt(LocalDateTime.now());
        try {
            attempt.setAnswersJson(objectMapper.writeValueAsString(answers));
        } catch (Exception ignored) {}
        attemptRepository.save(attempt);

        ExamResult result = new ExamResult();
        result.setAttempt(attempt);
        result.setStudent(student);
        result.setExam(exam);
        result.setTotalMarks(totalMarks);
        result.setObtainedMarks(obtainedMarks);
        result.setPercentage(percentage);
        result.setCorrectCount(correctCount);
        result.setTotalQuestions(questions.size());
        result.setPassed(passed);
        result.setEvaluatedAt(LocalDateTime.now());
        result = resultRepository.save(result);

        return toResultDto(result);
    }

    @Transactional(readOnly = true)
    public List<ExamResultDto> getStudentResults(String email) {
        Student student = studentRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));
        return resultRepository.findByStudent_IdOrderByEvaluatedAtDesc(student.getId())
                .stream().map(ExamService::toResultDto).toList();
    }

    @Transactional(readOnly = true)
    public List<ExamManageDto> getManageExamsForUser(String email, boolean isAdmin) {
        List<Exam> exams;
        if (isAdmin) {
            exams = examRepository.findAll();
        } else {
            Faculty faculty = facultyRepository.findByUser_Email(email)
                    .orElseThrow(() -> new ResourceNotFoundException("Faculty profile not found"));
            exams = examRepository.findByCourse_Faculty_Id(faculty.getId());
        }
        return exams.stream().map(this::toManageDto).toList();
    }

    @Transactional
    public ExamManageDto createExam(String email, boolean isAdmin, ExamRequest req) {
        Course course = courseRepository.findById(req.courseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));
        verifyCourseOwnership(course, email, isAdmin);

        Exam exam = new Exam();
        exam.setCourse(course);
        exam.setTitle(req.title().trim());
        exam.setDescription(req.description());
        exam.setDurationMinutes(req.durationMinutes() != null && req.durationMinutes() > 0 ? req.durationMinutes() : 20);
        exam.setTotalMarks(0);
        exam.setPassingMarks(req.passingMarks() != null && req.passingMarks() > 0 ? req.passingMarks() : 50);
        exam.setActive(req.active() == null || req.active());
        exam = examRepository.save(exam);
        return toManageDto(exam);
    }

    @Transactional
    public QuestionManageDto addQuestion(String email, boolean isAdmin, Long examId, QuestionRequest req) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found"));
        verifyCourseOwnership(exam.getCourse(), email, isAdmin);

        String correct = req.correctOption().trim().toUpperCase();
        if (!List.of("A", "B", "C", "D").contains(correct)) {
            throw new BadRequestException("Correct option must be A, B, C, or D");
        }

        Question q = new Question();
        q.setExam(exam);
        q.setQuestionText(req.questionText().trim());
        q.setOptionA(req.optionA().trim());
        q.setOptionB(req.optionB().trim());
        q.setOptionC(req.optionC().trim());
        q.setOptionD(req.optionD().trim());
        q.setCorrectOption(correct);
        q.setMarks(req.marks() != null && req.marks() > 0 ? req.marks() : 10);
        q = questionRepository.save(q);

        recalculateExamTotal(exam);
        return new QuestionManageDto(q.getId(), q.getQuestionText(), q.getOptionA(),
                q.getOptionB(), q.getOptionC(), q.getOptionD(), q.getCorrectOption(), q.getMarks());
    }

    @Transactional
    public void deleteQuestion(String email, boolean isAdmin, Long questionId) {
        Question q = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found"));
        Exam exam = q.getExam();
        verifyCourseOwnership(exam.getCourse(), email, isAdmin);
        questionRepository.delete(q);
        recalculateExamTotal(exam);
    }

    @Transactional
    public void deleteExam(String email, boolean isAdmin, Long examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found"));
        verifyCourseOwnership(exam.getCourse(), email, isAdmin);
        examRepository.delete(exam);
    }

    private void recalculateExamTotal(Exam exam) {
        int sum = questionRepository.findByExam_IdOrderByIdAsc(exam.getId())
                .stream().mapToInt(Question::getMarks).sum();
        exam.setTotalMarks(sum);
        if (exam.getPassingMarks() > sum && sum > 0) {
            exam.setPassingMarks((int) Math.ceil(sum * 0.5));
        }
        examRepository.save(exam);
    }

    private void verifyCourseOwnership(Course course, String email, boolean isAdmin) {
        if (isAdmin) return;
        Faculty faculty = facultyRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty profile not found"));
        if (course.getFaculty() == null || !course.getFaculty().getId().equals(faculty.getId())) {
            throw new BadRequestException("You can only manage exams for courses assigned to you");
        }
    }

    public ExamManageDto toManageDto(Exam e) {
        List<QuestionManageDto> qs = questionRepository.findByExam_IdOrderByIdAsc(e.getId()).stream()
                .map(q -> new QuestionManageDto(q.getId(), q.getQuestionText(),
                        q.getOptionA(), q.getOptionB(), q.getOptionC(), q.getOptionD(),
                        q.getCorrectOption(), q.getMarks()))
                .toList();
        return new ExamManageDto(
                e.getId(), e.getCourse().getId(), e.getCourse().getTitle(),
                e.getTitle(), e.getDescription(), e.getDurationMinutes(),
                e.getTotalMarks(), e.getPassingMarks(), e.isActive(), qs
        );
    }

    public static ExamResultDto toResultDto(ExamResult r) {
        return new ExamResultDto(
                r.getId(),
                r.getAttempt().getId(),
                r.getExam().getId(),
                r.getExam().getTitle(),
                r.getExam().getCourse().getId(),
                r.getExam().getCourse().getTitle(),
                r.getStudent().getId(),
                r.getStudent().getUser().getFullName(),
                r.getStudent().getUser().getEmail(),
                r.getTotalMarks(),
                r.getObtainedMarks(),
                r.getPercentage(),
                r.getCorrectCount(),
                r.getTotalQuestions(),
                r.isPassed(),
                r.getEvaluatedAt()
        );
    }
}

package com.lmsacademy.service;

import com.lmsacademy.dto.AdminDtos.*;
import com.lmsacademy.dto.CourseDtos.*;
import com.lmsacademy.dto.ExamDtos.ExamResultDto;
import com.lmsacademy.entity.*;
import com.lmsacademy.exception.BadRequestException;
import com.lmsacademy.exception.ResourceNotFoundException;
import com.lmsacademy.repository.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final StudentRepository studentRepository;
    private final FacultyRepository facultyRepository;
    private final CategoryRepository categoryRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final ExamRepository examRepository;
    private final ExamAttemptRepository examAttemptRepository;
    private final ExamResultRepository examResultRepository;
    private final CertificateRepository certificateRepository;
    private final PasswordEncoder passwordEncoder;
    private final CourseService courseService;

    public AdminService(UserRepository userRepository,
                        RoleRepository roleRepository,
                        StudentRepository studentRepository,
                        FacultyRepository facultyRepository,
                        CategoryRepository categoryRepository,
                        CourseRepository courseRepository,
                        EnrollmentRepository enrollmentRepository,
                        ExamRepository examRepository,
                        ExamAttemptRepository examAttemptRepository,
                        ExamResultRepository examResultRepository,
                        CertificateRepository certificateRepository,
                        PasswordEncoder passwordEncoder,
                        CourseService courseService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.studentRepository = studentRepository;
        this.facultyRepository = facultyRepository;
        this.categoryRepository = categoryRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.examRepository = examRepository;
        this.examAttemptRepository = examAttemptRepository;
        this.examResultRepository = examResultRepository;
        this.certificateRepository = certificateRepository;
        this.passwordEncoder = passwordEncoder;
        this.courseService = courseService;
    }

    @Transactional(readOnly = true)
    public AdminStatsDto getPlatformStats() {
        Map<String, Long> coursesByCategory = new LinkedHashMap<>();
        Map<String, Long> enrollmentsByCategory = new LinkedHashMap<>();

        for (Category cat : categoryRepository.findAll()) {
            long cCount = courseRepository.countByCategory_Id(cat.getId());
            coursesByCategory.put(cat.getName(), cCount);
            long eCount = courseRepository.findByCategory_Id(cat.getId()).stream()
                    .mapToLong(c -> enrollmentRepository.countByCourse_Id(c.getId()))
                    .sum();
            enrollmentsByCategory.put(cat.getName(), eCount);
        }

        return new AdminStatsDto(
                studentRepository.count(),
                facultyRepository.count(),
                courseRepository.count(),
                categoryRepository.count(),
                enrollmentRepository.count(),
                enrollmentRepository.countByCompletedTrue(),
                examRepository.count(),
                examAttemptRepository.count(),
                examResultRepository.countByPassedTrue(),
                certificateRepository.count(),
                coursesByCategory,
                enrollmentsByCategory
        );
    }

    @Transactional(readOnly = true)
    public List<FacultySummaryDto> getAllFaculty() {
        return facultyRepository.findAll().stream()
                .map(this::toFacultyDto)
                .toList();
    }

    @Transactional
    public FacultySummaryDto createFaculty(CreateFacultyRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new BadRequestException("Email is already registered");
        }
        Role role = roleRepository.findByName(RoleName.ROLE_FACULTY)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty role not found"));

        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(req.password()));
        user.setPhone(req.phone());
        user.setRole(role);
        user.setActive(true);
        user = userRepository.save(user);

        Faculty f = new Faculty();
        f.setUser(user);
        f.setDepartment(req.department().trim());
        f.setDesignation(req.designation() != null && !req.designation().isBlank() ? req.designation() : "Assistant Professor");
        f.setExpertise(req.expertise());
        f.setBio(req.bio());
        f = facultyRepository.save(f);
        return toFacultyDto(f);
    }

    @Transactional
    public FacultySummaryDto updateFaculty(Long facultyId, UpdateFacultyRequest req) {
        Faculty f = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new ResourceNotFoundException("Faculty not found"));
        User u = f.getUser();
        if (req.fullName() != null && !req.fullName().isBlank()) u.setFullName(req.fullName().trim());
        if (req.phone() != null) u.setPhone(req.phone());
        if (req.active() != null) u.setActive(req.active());
        userRepository.save(u);

        if (req.department() != null && !req.department().isBlank()) f.setDepartment(req.department().trim());
        if (req.designation() != null) f.setDesignation(req.designation());
        if (req.expertise() != null) f.setExpertise(req.expertise());
        if (req.bio() != null) f.setBio(req.bio());
        f = facultyRepository.save(f);
        return toFacultyDto(f);
    }

    @Transactional(readOnly = true)
    public List<StudentSummaryDto> getAllStudents() {
        return studentRepository.findAll().stream()
                .map(s -> {
                    List<Enrollment> enrs = enrollmentRepository.findByStudent_IdOrderByEnrolledAtDesc(s.getId());
                    int completed = (int) enrs.stream().filter(Enrollment::isCompleted).count();
                    int certs = certificateRepository.findByStudent_IdOrderByIssuedDateDesc(s.getId()).size();
                    return new StudentSummaryDto(
                            s.getId(),
                            s.getUser().getId(),
                            s.getUser().getFullName(),
                            s.getUser().getEmail(),
                            s.getUser().getPhone(),
                            s.getEnrollmentNumber(),
                            s.getEducationLevel(),
                            s.getUser().isActive(),
                            enrs.size(),
                            completed,
                            certs,
                            s.getJoinedDate()
                    );
                })
                .toList();
    }

    @Transactional
    public void toggleUserStatus(Long userId, boolean active) {
        User u = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (u.getRole().getName() == RoleName.ROLE_ADMIN) {
            throw new BadRequestException("Cannot deactivate an admin account");
        }
        u.setActive(active);
        userRepository.save(u);
    }

    @Transactional
    public CategoryDto createCategory(CategoryRequest req) {
        if (categoryRepository.existsByNameIgnoreCase(req.name().trim())) {
            throw new BadRequestException("Category already exists");
        }
        Category c = new Category(req.name().trim(), req.description(),
                req.icon() != null && !req.icon().isBlank() ? req.icon() : "book");
        c = categoryRepository.save(c);
        return new CategoryDto(c.getId(), c.getName(), c.getDescription(), c.getIcon(), 0);
    }

    @Transactional
    public CategoryDto updateCategory(Long categoryId, CategoryRequest req) {
        Category c = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        c.setName(req.name().trim());
        c.setDescription(req.description());
        if (req.icon() != null) c.setIcon(req.icon());
        c = categoryRepository.save(c);
        return new CategoryDto(c.getId(), c.getName(), c.getDescription(), c.getIcon(),
                courseRepository.countByCategory_Id(c.getId()));
    }

    @Transactional
    public void deleteCategory(Long categoryId) {
        if (courseRepository.countByCategory_Id(categoryId) > 0) {
            throw new BadRequestException("Cannot delete a category that still has courses assigned");
        }
        categoryRepository.deleteById(categoryId);
    }

    @Transactional(readOnly = true)
    public List<EnrollmentDto> getAllEnrollments() {
        return enrollmentRepository.findAll().stream()
                .map(courseService::toEnrollmentDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ExamResultDto> getAllResults() {
        return examResultRepository.findAll().stream()
                .sorted(Comparator.comparing(ExamResult::getEvaluatedAt).reversed())
                .map(ExamService::toResultDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CertificateDto> getAllCertificates() {
        return certificateRepository.findAllByOrderByIssuedDateDesc().stream()
                .map(CertificateService::toDto)
                .toList();
    }

    private FacultySummaryDto toFacultyDto(Faculty f) {
        return new FacultySummaryDto(
                f.getId(),
                f.getUser().getId(),
                f.getUser().getFullName(),
                f.getUser().getEmail(),
                f.getUser().getPhone(),
                f.getDepartment(),
                f.getDesignation(),
                f.getExpertise(),
                f.getBio(),
                f.getUser().isActive(),
                courseRepository.findByFaculty_Id(f.getId()).size(),
                f.getUser().getCreatedAt()
        );
    }
}

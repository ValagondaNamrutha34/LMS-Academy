package com.lmsacademy.service;

import com.lmsacademy.dto.AuthDtos.*;
import com.lmsacademy.entity.*;
import com.lmsacademy.exception.BadRequestException;
import com.lmsacademy.exception.ResourceNotFoundException;
import com.lmsacademy.repository.*;
import com.lmsacademy.security.CustomUserDetailsService;
import com.lmsacademy.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final StudentRepository studentRepository;
    private final FacultyRepository facultyRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;

    public AuthService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       StudentRepository studentRepository,
                       FacultyRepository facultyRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       AuthenticationManager authenticationManager,
                       CustomUserDetailsService userDetailsService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.studentRepository = studentRepository;
        this.facultyRepository = facultyRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
    }

    @Transactional
    public AuthResponse registerStudent(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email().trim().toLowerCase())) {
            throw new BadRequestException("An account with this email already exists");
        }

        Role studentRole = roleRepository.findByName(RoleName.ROLE_STUDENT)
                .orElseThrow(() -> new ResourceNotFoundException("Student role not initialized"));

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(request.email().trim().toLowerCase());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setPhone(request.phone());
        user.setRole(studentRole);
        user.setActive(true);
        user = userRepository.save(user);

        Student student = new Student();
        student.setUser(user);
        student.setEnrollmentNumber("LMS-" + LocalDate.now().getYear() + "-"
                + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        student.setEducationLevel(request.educationLevel() != null ? request.educationLevel() : "Undergraduate");
        student.setJoinedDate(LocalDate.now());
        student = studentRepository.save(student);

        return buildAuthResponse(user, student.getId(), student.getEnrollmentNumber(), null);
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.password())
        );

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.isActive()) {
            throw new BadRequestException("Your account has been deactivated. Please contact the administrator.");
        }

        Long profileId = null;
        String enrollmentNumber = null;
        String department = null;

        if (user.getRole().getName() == RoleName.ROLE_STUDENT) {
            Student s = studentRepository.findByUser_Id(user.getId()).orElse(null);
            if (s != null) {
                profileId = s.getId();
                enrollmentNumber = s.getEnrollmentNumber();
            }
        } else if (user.getRole().getName() == RoleName.ROLE_FACULTY) {
            Faculty f = facultyRepository.findByUser_Id(user.getId()).orElse(null);
            if (f != null) {
                profileId = f.getId();
                department = f.getDepartment();
            }
        }

        return buildAuthResponse(user, profileId, enrollmentNumber, department);
    }

    public UserProfileResponse getCurrentProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Long profileId = null;
        String enrollmentNumber = null;
        String educationLevel = null;
        String department = null;
        String designation = null;
        String expertise = null;

        if (user.getRole().getName() == RoleName.ROLE_STUDENT) {
            Student s = studentRepository.findByUser_Id(user.getId()).orElse(null);
            if (s != null) {
                profileId = s.getId();
                enrollmentNumber = s.getEnrollmentNumber();
                educationLevel = s.getEducationLevel();
            }
        } else if (user.getRole().getName() == RoleName.ROLE_FACULTY) {
            Faculty f = facultyRepository.findByUser_Id(user.getId()).orElse(null);
            if (f != null) {
                profileId = f.getId();
                department = f.getDepartment();
                designation = f.getDesignation();
                expertise = f.getExpertise();
            }
        }

        return new UserProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().getName().name(),
                user.getPhone(),
                user.isActive(),
                profileId,
                enrollmentNumber,
                educationLevel,
                department,
                designation,
                expertise
        );
    }

    private AuthResponse buildAuthResponse(User user, Long profileId, String enrollmentNumber, String department) {
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        Map<String, Object> claims = new HashMap<>();
        claims.put("role", user.getRole().getName().name());
        claims.put("userId", user.getId());
        claims.put("fullName", user.getFullName());
        String token = jwtService.generateToken(userDetails, claims);

        return new AuthResponse(
                token,
                "Bearer",
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().getName().name(),
                profileId,
                enrollmentNumber,
                department
        );
    }
}

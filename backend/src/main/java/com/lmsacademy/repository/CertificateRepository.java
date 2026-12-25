package com.lmsacademy.repository;

import com.lmsacademy.entity.Certificate;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CertificateRepository extends JpaRepository<Certificate, Long> {
    Optional<Certificate> findByCertificateCode(String certificateCode);
    Optional<Certificate> findByStudent_IdAndCourse_Id(Long studentId, Long courseId);
    List<Certificate> findByStudent_IdOrderByIssuedDateDesc(Long studentId);
    List<Certificate> findAllByOrderByIssuedDateDesc();
}

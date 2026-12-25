package com.lmsacademy.controller;

import com.lmsacademy.dto.AdminDtos.CertificateDto;
import com.lmsacademy.service.CertificateService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/certificates")
public class CertificateController {

    private final CertificateService certificateService;

    public CertificateController(CertificateService certificateService) {
        this.certificateService = certificateService;
    }

    @GetMapping("/my")
    public ResponseEntity<List<CertificateDto>> myCertificates(Authentication auth) {
        return ResponseEntity.ok(certificateService.getStudentCertificates(auth.getName()));
    }

    @PostMapping("/generate/{courseId}")
    public ResponseEntity<CertificateDto> generate(Authentication auth, @PathVariable Long courseId) {
        return ResponseEntity.ok(certificateService.generateOrGetCertificate(auth.getName(), courseId));
    }

    @GetMapping("/verify/{code}")
    public ResponseEntity<CertificateDto> verify(@PathVariable String code) {
        return ResponseEntity.ok(certificateService.verifyCertificate(code));
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<byte[]> downloadPdf(Authentication auth, @PathVariable Long id) {
        boolean isStaff = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_FACULTY"));
        byte[] pdf = certificateService.generatePdf(id, auth.getName(), isStaff);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=LMS-Academy-Certificate-" + id + ".pdf")
                .body(pdf);
    }
}

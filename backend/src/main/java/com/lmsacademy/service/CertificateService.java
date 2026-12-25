package com.lmsacademy.service;

import com.lmsacademy.dto.AdminDtos.CertificateDto;
import com.lmsacademy.entity.*;
import com.lmsacademy.exception.BadRequestException;
import com.lmsacademy.exception.ResourceNotFoundException;
import com.lmsacademy.repository.*;
import com.lowagie.text.*;
import com.lowagie.text.pdf.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class CertificateService {

    private final CertificateRepository certificateRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final ExamResultRepository examResultRepository;

    @Value("${app.certificate.min-progress-percent:100}")
    private double minProgressPercent;

    public CertificateService(CertificateRepository certificateRepository,
                              StudentRepository studentRepository,
                              CourseRepository courseRepository,
                              EnrollmentRepository enrollmentRepository,
                              ExamResultRepository examResultRepository) {
        this.certificateRepository = certificateRepository;
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.examResultRepository = examResultRepository;
    }

    @Transactional
    public CertificateDto generateOrGetCertificate(String email, Long courseId) {
        Student student = studentRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        Optional<Certificate> existing = certificateRepository.findByStudent_IdAndCourse_Id(student.getId(), courseId);
        if (existing.isPresent()) {
            return toDto(existing.get());
        }

        Enrollment enrollment = enrollmentRepository.findByStudent_IdAndCourse_Id(student.getId(), courseId)
                .orElseThrow(() -> new BadRequestException("You are not enrolled in this course"));

        if (enrollment.getCompletionPercent() < minProgressPercent) {
            throw new BadRequestException(String.format(
                    "Complete all course lessons first (current progress: %.0f%%, required: %.0f%%)",
                    enrollment.getCompletionPercent(), minProgressPercent));
        }

        List<ExamResult> results = examResultRepository
                .findByStudent_IdAndExam_Course_IdOrderByPercentageDesc(student.getId(), courseId);
        boolean passed = results.stream().anyMatch(ExamResult::isPassed);
        if (!passed) {
            throw new BadRequestException("You must pass the course examination before earning a certificate");
        }

        double bestScore = results.get(0).getPercentage();
        String code = "LMSA-" + LocalDate.now().getYear() + "-"
                + courseId + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Certificate cert = new Certificate();
        cert.setCertificateCode(code);
        cert.setStudent(student);
        cert.setCourse(course);
        cert.setIssuedDate(LocalDate.now());
        cert.setFinalScorePercent(bestScore);
        cert = certificateRepository.save(cert);

        return toDto(cert);
    }

    @Transactional(readOnly = true)
    public List<CertificateDto> getStudentCertificates(String email) {
        Student student = studentRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));
        return certificateRepository.findByStudent_IdOrderByIssuedDateDesc(student.getId())
                .stream().map(CertificateService::toDto).toList();
    }

    @Transactional(readOnly = true)
    public CertificateDto verifyCertificate(String code) {
        Certificate cert = certificateRepository.findByCertificateCode(code.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found for code: " + code));
        return toDto(cert);
    }

    @Transactional(readOnly = true)
    public byte[] generatePdf(Long certificateId, String requesterEmail, boolean isAdminOrFaculty) {
        Certificate cert = certificateRepository.findById(certificateId)
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found"));

        if (!isAdminOrFaculty && !cert.getStudent().getUser().getEmail().equalsIgnoreCase(requesterEmail)) {
            throw new BadRequestException("You are not authorized to download this certificate");
        }

        return renderCertificatePdf(cert);
    }

    private byte[] renderCertificatePdf(Certificate cert) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A4.rotate(), 56, 56, 48, 44);
            PdfWriter writer = PdfWriter.getInstance(doc, out);
            doc.open();

            // IMPORTANT: use getDirectContentUnder() so background & borders stay BEHIND all text
            PdfContentByte cb = writer.getDirectContentUnder();
            float w = doc.getPageSize().getWidth();
            float h = doc.getPageSize().getHeight();

            // Soft ivory-blue background tint
            cb.setColorFill(new Color(250, 252, 255));
            cb.rectangle(0, 0, w, h);
            cb.fill();

            // Top & bottom deep navy accent bars
            cb.setColorFill(new Color(19, 27, 58));
            cb.rectangle(0, h - 20, w, 20);
            cb.fill();
            cb.rectangle(0, 0, w, 20);
            cb.fill();

            // Subtle gold thin trim next to navy bars
            Color gold = new Color(217, 155, 38);
            cb.setColorFill(gold);
            cb.rectangle(0, h - 23, w, 3);
            cb.fill();
            cb.rectangle(0, 20, w, 3);
            cb.fill();

            // Outer navy border
            cb.setColorStroke(new Color(19, 27, 58));
            cb.setLineWidth(2.6f);
            cb.rectangle(30, 34, w - 60, h - 68);
            cb.stroke();

            // Inner cyan-blue accent border
            cb.setColorStroke(new Color(14, 165, 233));
            cb.setLineWidth(1.2f);
            cb.rectangle(38, 42, w - 76, h - 84);
            cb.stroke();

            // Gold corner ornaments
            cb.setColorFill(gold);
            cb.rectangle(30, h - 46, 36, 4); cb.fill();
            cb.rectangle(w - 66, h - 46, 36, 4); cb.fill();
            cb.rectangle(30, 42, 36, 4); cb.fill();
            cb.rectangle(w - 66, 42, 36, 4); cb.fill();

            // Subtle gold crest seal in bottom-right above footer border
            cb.setColorFill(new Color(254, 243, 199));
            cb.circle(w - 92, 92, 26);
            cb.fill();
            cb.setColorStroke(gold);
            cb.setLineWidth(1.6f);
            cb.circle(w - 92, 92, 26);
            cb.stroke();
            cb.setLineWidth(0.8f);
            cb.circle(w - 92, 92, 21);
            cb.stroke();
            cb.beginText();
            cb.setFontAndSize(BaseFont.createFont(BaseFont.HELVETICA_BOLD, BaseFont.WINANSI, false), 6.5f);
            cb.setColorFill(new Color(146, 64, 14));
            cb.showTextAligned(Element.ALIGN_CENTER, "VERIFIED", w - 92, 94, 0);
            cb.showTextAligned(Element.ALIGN_CENTER, "LMS", w - 92, 85, 0);
            cb.endText();

            // Fonts
            Font brandFont = new Font(Font.HELVETICA, 20, Font.BOLD, new Color(19, 27, 58));
            Font tagFont = new Font(Font.HELVETICA, 9, Font.BOLD, new Color(14, 116, 144));
            Font titleFont = new Font(Font.TIMES_ROMAN, 36, Font.BOLD, new Color(19, 27, 58));
            Font subtitleFont = new Font(Font.HELVETICA, 12, Font.NORMAL, new Color(71, 85, 105));
            Font nameFont = new Font(Font.TIMES_ROMAN, 32, Font.BOLDITALIC, new Color(37, 99, 235));
            Font courseFont = new Font(Font.HELVETICA, 22, Font.BOLD, new Color(19, 27, 58));
            Font bodyFont = new Font(Font.HELVETICA, 12, Font.NORMAL, new Color(71, 85, 105));
            Font metaLabel = new Font(Font.HELVETICA, 8, Font.BOLD, new Color(100, 116, 139));
            Font metaValue = new Font(Font.HELVETICA, 11, Font.BOLD, new Color(19, 27, 58));
            Font codeFont = new Font(Font.COURIER, 10, Font.BOLD, new Color(14, 116, 144));

            // Null-safe display strings
            String studentFullName = cert.getStudent() != null && cert.getStudent().getUser() != null
                    ? cert.getStudent().getUser().getFullName() : "Student";
            String courseName = cert.getCourse() != null ? cert.getCourse().getTitle() : "Course";
            String categoryName = cert.getCourse() != null && cert.getCourse().getCategory() != null
                    ? cert.getCourse().getCategory().getName() : "Technology";
            String difficulty = cert.getCourse() != null && cert.getCourse().getDifficulty() != null
                    ? cert.getCourse().getDifficulty() : "All Levels";
            String facultyName = cert.getCourse() != null && cert.getCourse().getFaculty() != null
                    && cert.getCourse().getFaculty().getUser() != null
                    ? cert.getCourse().getFaculty().getUser().getFullName()
                    : "Director of Academics";
            String dateStr = cert.getIssuedDate() != null
                    ? cert.getIssuedDate().format(DateTimeFormatter.ofPattern("MMMM dd, yyyy"))
                    : LocalDate.now().format(DateTimeFormatter.ofPattern("MMMM dd, yyyy"));

            Paragraph spacerTop = new Paragraph(" ", new Font(Font.HELVETICA, 16));
            spacerTop.setSpacingAfter(6);
            doc.add(spacerTop);

            Paragraph brand = new Paragraph("LMS ACADEMY", brandFont);
            brand.setAlignment(Element.ALIGN_CENTER);
            doc.add(brand);

            Paragraph tag = new Paragraph("CERTIFIED LEARNING & PROFESSIONAL DEVELOPMENT", tagFont);
            tag.setAlignment(Element.ALIGN_CENTER);
            tag.setSpacingBefore(3);
            tag.setSpacingAfter(26);
            doc.add(tag);

            Paragraph title = new Paragraph("Certificate of Completion", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingAfter(12);
            doc.add(title);

            Paragraph present = new Paragraph("This is proudly presented to", subtitleFont);
            present.setAlignment(Element.ALIGN_CENTER);
            present.setSpacingAfter(10);
            doc.add(present);

            // Student name inside a centered single-cell table so the underline always aligns cleanly
            PdfPTable nameTable = new PdfPTable(1);
            nameTable.setWidthPercentage(64);
            nameTable.setHorizontalAlignment(Element.ALIGN_CENTER);
            PdfPCell nameCell = new PdfPCell(new Phrase(studentFullName, nameFont));
            nameCell.setHorizontalAlignment(Element.ALIGN_CENTER);
            nameCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
            nameCell.setBorder(Rectangle.BOTTOM);
            nameCell.setBorderColorBottom(new Color(14, 165, 233));
            nameCell.setBorderWidthBottom(1.4f);
            nameCell.setPaddingTop(6);
            nameCell.setPaddingBottom(10);
            nameTable.addCell(nameCell);
            doc.add(nameTable);

            Paragraph desc = new Paragraph(
                    "for successfully completing all required modules, video lessons, and passing the final examination for",
                    bodyFont);
            desc.setAlignment(Element.ALIGN_CENTER);
            desc.setSpacingBefore(22);
            desc.setSpacingAfter(12);
            doc.add(desc);

            Paragraph courseTitle = new Paragraph(courseName, courseFont);
            courseTitle.setAlignment(Element.ALIGN_CENTER);
            courseTitle.setSpacingAfter(10);
            doc.add(courseTitle);

            String scoreText = String.format("Category: %s   |   Difficulty: %s   |   Final Exam Score: %.1f%%",
                    categoryName, difficulty, cert.getFinalScorePercent());
            Paragraph score = new Paragraph(scoreText, subtitleFont);
            score.setAlignment(Element.ALIGN_CENTER);
            score.setSpacingAfter(30);
            doc.add(score);

            // Signature & metadata table
            PdfPTable table = new PdfPTable(3);
            table.setWidthPercentage(84);
            table.setHorizontalAlignment(Element.ALIGN_CENTER);
            table.setWidths(new float[]{1.2f, 1.3f, 1.2f});

            table.addCell(metaCell(dateStr, "DATE OF COMPLETION", metaValue, metaLabel));
            table.addCell(metaCell(cert.getCertificateCode(), "CERTIFICATE ID", codeFont, metaLabel));
            table.addCell(metaCell(facultyName, "COURSE INSTRUCTOR", metaValue, metaLabel));

            doc.add(table);

            Paragraph footer = new Paragraph(
                    "Verify authenticity at LMS Academy Portal (/verify-certificate) using Certificate ID: " + cert.getCertificateCode(),
                    new Font(Font.HELVETICA, 8, Font.ITALIC, new Color(100, 116, 139)));
            footer.setAlignment(Element.ALIGN_CENTER);
            footer.setSpacingBefore(18);
            doc.add(footer);

            doc.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate certificate PDF: " + e.getMessage(), e);
        }
    }

    private PdfPCell metaCell(String value, String label, Font valueFont, Font labelFont) {
        PdfPCell cell = new PdfPCell();
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setPadding(6);

        Paragraph v = new Paragraph(value, valueFont);
        v.setAlignment(Element.ALIGN_CENTER);
        v.setSpacingAfter(4);
        cell.addElement(v);

        PdfPTable line = new PdfPTable(1);
        line.setWidthPercentage(75);
        PdfPCell lineCell = new PdfPCell();
        lineCell.setBorder(Rectangle.TOP);
        lineCell.setBorderColorTop(new Color(19, 27, 58));
        lineCell.setBorderWidthTop(0.8f);
        lineCell.setFixedHeight(4);
        line.addCell(lineCell);
        cell.addElement(line);

        Paragraph l = new Paragraph(label, labelFont);
        l.setAlignment(Element.ALIGN_CENTER);
        cell.addElement(l);
        return cell;
    }

    public static CertificateDto toDto(Certificate c) {
        return new CertificateDto(
                c.getId(),
                c.getCertificateCode(),
                c.getStudent().getId(),
                c.getStudent().getUser().getFullName(),
                c.getStudent().getUser().getEmail(),
                c.getCourse().getId(),
                c.getCourse().getTitle(),
                c.getCourse().getCategory().getName(),
                c.getCourse().getFaculty() != null ? c.getCourse().getFaculty().getUser().getFullName() : "LMS Faculty",
                c.getIssuedDate(),
                c.getFinalScorePercent()
        );
    }
}

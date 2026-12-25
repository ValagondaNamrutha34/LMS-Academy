-- LMS Academy MySQL Database Setup Script
-- Database: lms_academy
-- Note: Spring Boot JPA (ddl-auto=update) + DataInitializer automatically
-- create all tables and seed 24 courses, users, exams, and sample records.
-- Run this script first to ensure the database exists with UTF-8 encoding.

CREATE DATABASE IF NOT EXISTS lms_academy
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE lms_academy;

-- Sample Accounts (seeded automatically on backend startup with BCrypt passwords):
-- Admin:   admin@lmsacademy.com        / Admin@123
-- Faculty: aarav.sharma@lmsacademy.com / Faculty@123
-- Faculty: maya.nair@lmsacademy.com    / Faculty@123
-- Faculty: daniel.brooks@lmsacademy.com/ Faculty@123
-- Faculty: elena.carter@lmsacademy.com / Faculty@123
-- Student: student@lmsacademy.com      / Student@123
-- Student: ananya.verma@lmsacademy.com / Student@123
-- Student: liam.patel@lmsacademy.com   / Student@123

# LMS Academy — Complete Full-Stack Learning Management System

A professional, full-stack Learning Management System built with **React.js + Vite**, **Java 21 / Spring Boot 3**, **Spring Security (JWT + BCrypt)**, **Spring Data JPA**, **OpenPDF**, and **MySQL 8**.

---

## Features

- **Original LMS Academy Brand & Responsive UI** (Desktop, Tablet, Mobile)
- **Role-Based Authentication & Authorization (JWT + BCrypt)**
  - **Admin Console:** Platform analytics, courses CRUD, faculty creation, student/faculty account enable/disable, category management, enrollment/exam/certificate monitoring.
  - **Faculty Portal:** Assigned courses, add modules & video lessons with transcripts & notes, create MCQ exams & question banks, track enrolled student progress & exam submissions.
  - **Student Portal:** Register/login, browse/search/filter 24 courses, enroll, watch YouTube video lessons with transcripts & study notes, mark lessons completed (MySQL persisted), take timed MCQ exams with auto-evaluation, earn & download branded PDF certificates.
- **24 Pre-Seeded Courses** across 6 categories (Programming, Web Development, Database, Computer Science, Data and AI, Other Technologies) with 144 lessons, transcripts, notes, and 24 exams (120 MCQ questions).
- **Branded PDF Certificate Generation (OpenPDF)** unlocked after 100% lesson completion and passing the course exam, with public Certificate ID verification at `/verify-certificate`.

---

## Software Requirements

- **Java JDK 21+** (JDK 23 also supported)
- **Apache Maven 3.9+**
- **Node.js 18+** & **npm**
- **MySQL Server 8.0+**

---

## Project Structure

```text
LMS-Academy/
├── backend/                  # Spring Boot 3 REST API
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/lmsacademy/
│       │   ├── config/       # SecurityConfig, DataInitializer
│       │   ├── controller/   # 7 REST Controllers
│       │   ├── dto/          # Request/Response Records
│       │   ├── entity/       # 16 JPA Entities
│       │   ├── exception/    # Global Exception Handler
│       │   ├── repository/   # 15 Spring Data JPA Repositories
│       │   ├── security/     # JWT Service & Filter
│       │   └── service/      # Business Logic + OpenPDF Certificates
│       └── resources/application.properties
├── frontend/                 # React + Vite SPA
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── api/client.js
│       ├── components/
│       ├── context/
│       └── pages/            # Public, Student, Faculty & Admin pages
├── database/
│   └── schema.sql            # MySQL database creation script
└── README.md
```

---

## Setup & Execution (Windows PowerShell)

### 1. MySQL Database Setup
Ensure MySQL 8.0 service is running, then create the `lms_academy` database:
```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p -e "source database/schema.sql"
```
(Or open `database/schema.sql` in **MySQL Workbench** and execute it.)

### 2. Configure & Run Backend (Spring Boot 3)
Set your MySQL password if it is not `root`:
```powershell
cd backend
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
mvn spring-boot:run
```
Backend starts on **`http://localhost:8081`** (configurable via `PORT` environment variable). On first launch, `DataInitializer` automatically creates all tables and seeds roles, sample accounts, 6 categories, **24 courses**, lessons, transcripts, exams, questions, sample enrollments, and a sample certificate.

### 3. Run Frontend (React + Vite)
Open a second PowerShell window:
```powershell
cd frontend
npm install
npm run dev
```
Frontend opens on **`http://localhost:3000`** (with `/api` proxied automatically to `http://localhost:8081`).

---

## Sample Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@lmsacademy.com` | `Admin@123` |
| **Faculty** | `aarav.sharma@lmsacademy.com` | `Faculty@123` |
| **Faculty** | `maya.nair@lmsacademy.com` | `Faculty@123` |
| **Faculty** | `daniel.brooks@lmsacademy.com` | `Faculty@123` |
| **Faculty** | `elena.carter@lmsacademy.com` | `Faculty@123` |
| **Student** | `student@lmsacademy.com` | `Student@123` |
| **Student** | `ananya.verma@lmsacademy.com` | `Student@123` |
| **Student** | `liam.patel@lmsacademy.com` | `Student@123` |

*Sample Certificate ID for verification:* `LMSA-2026-1-STU001`

---

## API Overview

| Prefix | Access | Description |
| :--- | :--- | :--- |
| `/api/auth/**` | Public | Student registration, login (JWT), current profile (`/me`) |
| `/api/public/**` | Public | Stats, categories, searchable/filterable course catalog & details |
| `/api/student/**` | `STUDENT` | Dashboard, enroll, course player, lesson progress, exams, results |
| `/api/faculty/**` | `FACULTY` / `ADMIN` | Faculty dashboard, course/module/lesson CRUD |
| `/api/admin/**` | `ADMIN` | Stats, courses, categories, faculty/student accounts, monitoring |
| `/api/exams/take/**`, `/api/exams/submit/**` | `STUDENT` | Start timed exam attempt & submit for auto-evaluation |
| `/api/exams/manage/**` | `FACULTY` / `ADMIN` | Create/delete exams & MCQ questions |
| `/api/certificates/verify/{code}` | Public | Verify authenticity of a certificate ID |
| `/api/certificates/generate/{courseId}`, `/my` | `STUDENT` | Generate & list earned certificates |
| `/api/certificates/{id}/download` | Authenticated | Stream branded PDF certificate |

---

## Environment Variables (Backend)

- `DB_URL` — JDBC URL (default `jdbc:mysql://localhost:3306/lms_academy?...`)
- `DB_USERNAME` — MySQL username (default `root`)
- `DB_PASSWORD` — MySQL password (default `root`)
- `JWT_SECRET` — Base64 secret key for signing JWTs
- `JWT_EXPIRATION_MS` — Token lifetime in ms (default `86400000`, 24h)
- `CORS_ORIGINS` — Comma-separated allowed origins (default `http://localhost:5173,http://127.0.0.1:5173`)

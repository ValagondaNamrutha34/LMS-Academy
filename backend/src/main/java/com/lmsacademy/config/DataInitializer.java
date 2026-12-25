package com.lmsacademy.config;

import com.lmsacademy.entity.*;
import com.lmsacademy.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final FacultyRepository facultyRepository;
    private final CategoryRepository categoryRepository;
    private final CourseRepository courseRepository;
    private final CourseModuleRepository moduleRepository;
    private final LessonRepository lessonRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final LessonProgressRepository progressRepository;
    private final ExamRepository examRepository;
    private final QuestionRepository questionRepository;
    private final ExamAttemptRepository attemptRepository;
    private final ExamResultRepository resultRepository;
    private final CertificateRepository certificateRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(RoleRepository roleRepository,
                           UserRepository userRepository,
                           StudentRepository studentRepository,
                           FacultyRepository facultyRepository,
                           CategoryRepository categoryRepository,
                           CourseRepository courseRepository,
                           CourseModuleRepository moduleRepository,
                           LessonRepository lessonRepository,
                           EnrollmentRepository enrollmentRepository,
                           LessonProgressRepository progressRepository,
                           ExamRepository examRepository,
                           QuestionRepository questionRepository,
                           ExamAttemptRepository attemptRepository,
                           ExamResultRepository resultRepository,
                           CertificateRepository certificateRepository,
                           PasswordEncoder passwordEncoder) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.facultyRepository = facultyRepository;
        this.categoryRepository = categoryRepository;
        this.courseRepository = courseRepository;
        this.moduleRepository = moduleRepository;
        this.lessonRepository = lessonRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.progressRepository = progressRepository;
        this.examRepository = examRepository;
        this.questionRepository = questionRepository;
        this.attemptRepository = attemptRepository;
        this.resultRepository = resultRepository;
        this.certificateRepository = certificateRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        // Ensure roles exist
        Role adminRole = ensureRole(RoleName.ROLE_ADMIN);
        Role facultyRole = ensureRole(RoleName.ROLE_FACULTY);
        Role studentRole = ensureRole(RoleName.ROLE_STUDENT);

        if (userRepository.count() > 0 && courseRepository.count() >= 24) {
            log.info("LMS Academy database already seeded ({} courses).", courseRepository.count());
            return;
        }

        log.info("Seeding LMS Academy initial data...");

        // Admin Account
        createUserIfMissing("System Administrator", "admin@lmsacademy.com", "Admin@123", "+1-555-0100", adminRole);

        // Faculty Accounts
        Faculty f1 = createFacultyIfMissing("Dr. Aarav Sharma", "aarav.sharma@lmsacademy.com", "Faculty@123",
                "+1-555-0201", "Computer Science", "Senior Professor", "Python, Java, Algorithms & Systems",
                "12+ years teaching core computer science and software engineering across universities and industry bootcamps.", facultyRole);
        Faculty f2 = createFacultyIfMissing("Prof. Maya Nair", "maya.nair@lmsacademy.com", "Faculty@123",
                "+1-555-0202", "Web Engineering", "Lead Instructor", "HTML, CSS, React.js, Node.js, Full Stack",
                "Principal frontend architect passionate about building accessible, scalable modern web platforms.", facultyRole);
        Faculty f3 = createFacultyIfMissing("Dr. Daniel Brooks", "daniel.brooks@lmsacademy.com", "Faculty@123",
                "+1-555-0203", "Data & AI", "Associate Professor", "SQL, Data Science, Machine Learning, AI",
                "Applied ML researcher focused on practical analytics pipelines and interpretable models.", facultyRole);
        Faculty f4 = createFacultyIfMissing("Prof. Elena Carter", "elena.carter@lmsacademy.com", "Faculty@123",
                "+1-555-0204", "Cloud & Security", "Principal Architect", "Networks, Cybersecurity, Cloud, AWS",
                "Cloud security engineer with deep experience in AWS architectures, zero-trust networking, and DevSecOps.", facultyRole);

        // Student Accounts
        Student s1 = createStudentIfMissing("Rohan Mehta", "student@lmsacademy.com", "Student@123",
                "+1-555-0301", "LMS-2026-STU001", "B.Tech Computer Science", studentRole);
        Student s2 = createStudentIfMissing("Ananya Verma", "ananya.verma@lmsacademy.com", "Student@123",
                "+1-555-0302", "LMS-2026-STU002", "M.Sc Data Science", studentRole);
        Student s3 = createStudentIfMissing("Liam Patel", "liam.patel@lmsacademy.com", "Student@123",
                "+1-555-0303", "LMS-2026-STU003", "Undergraduate IT", studentRole);

        // Categories
        Category cProg = ensureCategory("Programming", "Master foundational and advanced programming languages and algorithms.", "code");
        Category cWeb = ensureCategory("Web Development", "Build responsive, modern full-stack web applications.", "globe");
        Category cDb = ensureCategory("Database", "Design, query, and optimize relational and NoSQL databases.", "database");
        Category cCs = ensureCategory("Computer Science", "Deep dive into OS, networks, software engineering, and security.", "cpu");
        Category cAi = ensureCategory("Data and AI", "Analyze data and build intelligent machine learning systems.", "brain");
        Category cOther = ensureCategory("Other Technologies", "Scale modern workloads with cloud computing and AWS.", "cloud");

        if (courseRepository.count() > 0) {
            return;
        }

        // Seed 24 Courses with Modules, Lessons, Transcripts, Notes, and Exams
        List<Course> seeded = new ArrayList<>();

        // Programming (6)
        seeded.add(seedCourse("Python Programming",
                "Learn Python from syntax basics to functions, OOP, file handling, and automation with hands-on exercises.",
                thumb("1526374965328-7f61d4dc18c5"), cProg, f1, "Beginner", "14 Hours",
                "https://www.youtube.com/embed/_uQrJ0TkZlc",
                new String[]{"Write clean, idiomatic Python scripts", "Work with lists, dicts, sets, and tuples", "Apply OOP principles effectively", "Handle files and exceptions safely"},
                new String[]{"Introduction & Environment Setup", "Control Flow & Data Structures", "Functions, Modules & OOP"},
                pythonQuestions()));

        seeded.add(seedCourse("Java Programming",
                "Build strong foundations in Java 21 covering OOP, collections, exception handling, streams, and multithreading.",
                thumb("1517694712202-14dd9538aa97"), cProg, f1, "Intermediate", "18 Hours",
                "https://www.youtube.com/embed/eIrMbAQSU34",
                new String[]{"Master classes, inheritance, and polymorphism", "Use Java Collections & Streams API", "Write robust exception-safe applications"},
                new String[]{"Core Java Syntax & Types", "Object-Oriented Design in Java", "Collections, Streams & Concurrency"},
                javaQuestions()));

        seeded.add(seedCourse("C Programming",
                "Understand low-level programming with C: memory layout, pointers, structs, dynamic allocation, and file I/O.",
                thumb("1555066931-4365d14bab8c"), cProg, f1, "Beginner", "12 Hours",
                "https://www.youtube.com/embed/KJgsSFOSQv0",
                new String[]{"Write structured C programs", "Understand pointers and memory addresses", "Manage heap allocation safely with malloc/free"},
                new String[]{"C Basics & Control Structures", "Functions, Arrays & Pointers", "Structs, Dynamic Memory & File I/O"},
                genericQuestions("C Programming",
                        new Q("Which operator is used to access the memory address of a variable in C?", "*", "&", "->", "#", "B"),
                        new Q("Which header file declares printf() and scanf()?", "<stdlib.h>", "<string.h>", "<stdio.h>", "<math.h>", "C"),
                        new Q("What does malloc() return if allocation fails?", "0 / NULL", "-1", "void", "Garbage value", "A"),
                        new Q("Which loop guarantees at least one execution?", "for", "while", "do-while", "nested for", "C"),
                        new Q("Array indexing in C starts at which value?", "1", "0", "-1", "Depends on compiler", "B"))));

        seeded.add(seedCourse("C++ Programming",
                "Modern C++ development featuring OOP, templates, STL containers, smart pointers, and performance tuning.",
                thumb("1515879218367-8466d910aaa4"), cProg, f1, "Intermediate", "16 Hours",
                "https://www.youtube.com/embed/vLnPwxZdW4Y",
                new String[]{"Design reusable classes and templates", "Leverage STL vectors, maps, and algorithms", "Manage memory cleanly with RAII and smart pointers"},
                new String[]{"Modern C++ Fundamentals", "Classes, References & Smart Pointers", "STL Containers & Algorithms"},
                genericQuestions("C++ Programming",
                        new Q("Which STL container provides dynamic contiguous array storage?", "std::list", "std::vector", "std::set", "std::stack", "B"),
                        new Q("Which concept allows a single function name to work with different parameter types?", "Encapsulation", "Function Overloading", "Abstraction", "Destruction", "B"),
                        new Q("What is RAII primarily used for in C++?", "String formatting", "Automatic resource management", "GUI rendering", "Network sockets", "B"),
                        new Q("Which smart pointer enforces exclusive ownership?", "std::shared_ptr", "std::weak_ptr", "std::unique_ptr", "std::auto_ptr", "C"),
                        new Q("Which keyword declares a virtual destructor?", "static", "virtual", "const", "inline", "B"))));

        seeded.add(seedCourse("JavaScript Fundamentals",
                "Master ES6+ JavaScript including closures, promises, async/await, DOM manipulation, and modern browser APIs.",
                thumb("1579468118864-1b9ea3c0db4a"), cProg, f2, "Beginner", "13 Hours",
                "https://www.youtube.com/embed/W6NZfCO5SIk",
                new String[]{"Use modern ES6+ syntax cleanly", "Master asynchronous flows with Promises & async/await", "Manipulate the DOM and handle events"},
                new String[]{"Variables, Functions & Scope", "Objects, Arrays & ES6+ Features", "Async JavaScript & DOM APIs"},
                genericQuestions("JavaScript Fundamentals",
                        new Q("Which keyword creates a block-scoped variable that cannot be reassigned?", "var", "let", "const", "static", "C"),
                        new Q("What does === check in JavaScript?", "Value only", "Type only", "Both value and type", "Memory reference only", "C"),
                        new Q("Which method converts a JSON string into a JavaScript object?", "JSON.stringify()", "JSON.parse()", "JSON.object()", "Object.parse()", "B"),
                        new Q("What is a closure in JavaScript?", "A syntax error", "A function remembering its lexical scope", "A loop terminator", "A class constructor", "B"),
                        new Q("Which keyword pauses execution inside an async function until a Promise resolves?", "yield", "defer", "await", "wait", "C"))));

        seeded.add(seedCourse("Data Structures and Algorithms",
                "Crack coding interviews and build efficient software with arrays, trees, graphs, sorting, and dynamic programming.",
                thumb("1509228468518-180dd4864904"), cProg, f1, "Advanced", "22 Hours",
                "https://www.youtube.com/embed/8hly31xKli0",
                new String[]{"Analyze time and space complexity using Big-O", "Implement linked lists, stacks, queues, trees, and graphs", "Solve problems using recursion and dynamic programming"},
                new String[]{"Complexity Analysis & Linear Structures", "Trees, Heaps & Hashing", "Graphs, Sorting & Dynamic Programming"},
                genericQuestions("DSA",
                        new Q("What is the average time complexity of binary search?", "O(n)", "O(log n)", "O(n log n)", "O(1)", "B"),
                        new Q("Which data structure follows LIFO order?", "Queue", "Stack", "Heap", "Graph", "B"),
                        new Q("Which traversal visits BST nodes in sorted ascending order?", "Preorder", "Inorder", "Postorder", "Level order", "B"),
                        new Q("Which algorithm finds shortest paths in a graph with non-negative edge weights?", "Kruskal's", "Dijkstra's", "Prim's", "DFS", "B"),
                        new Q("What is the worst-case time complexity of Merge Sort?", "O(n)", "O(n^2)", "O(n log n)", "O(log n)", "C"))));

        // Web Development (5)
        seeded.add(seedCourse("HTML",
                "Craft semantic, accessible, SEO-friendly web page structures using modern HTML5 elements, forms, and media.",
                thumb("1542831371-29b0f74f9713"), cWeb, f2, "Beginner", "6 Hours",
                "https://www.youtube.com/embed/pQN-pnXPaVg",
                new String[]{"Structure documents with semantic HTML5 tags", "Build accessible forms with validation", "Embed multimedia and responsive images"},
                new String[]{"HTML5 Document Anatomy", "Semantic Tags, Tables & Lists", "Forms, Media & Accessibility"},
                genericQuestions("HTML",
                        new Q("Which HTML5 tag represents the main navigation links?", "<section>", "<nav>", "<header>", "<aside>", "B"),
                        new Q("Which attribute makes an image accessible to screen readers?", "title", "src", "alt", "name", "C"),
                        new Q("Which input type enforces an email format check?", "type='mail'", "type='text'", "type='email'", "type='address'", "C"),
                        new Q("Which element defines the largest heading?", "<h6>", "<head>", "<h1>", "<heading>", "C"),
                        new Q("Which attribute opens a hyperlink in a new tab?", "open='_new'", "target='_blank'", "href='_new'", "window='tab'", "B"))));

        seeded.add(seedCourse("CSS",
                "Design stunning, responsive layouts with modern CSS3 including Flexbox, Grid, custom properties, and animations.",
                thumb("1523437113738-bbd3cc89fb19"), cWeb, f2, "Beginner", "9 Hours",
                "https://www.youtube.com/embed/1Rs2ND1ryYc",
                new String[]{"Master box model, specificity, and cascade", "Build responsive layouts with Flexbox & CSS Grid", "Craft clean UI tokens using CSS custom properties"},
                new String[]{"Selectors, Box Model & Typography", "Flexbox & CSS Grid Mastery", "Responsive Design & Transitions"},
                genericQuestions("CSS",
                        new Q("Which CSS layout module is best for two-dimensional rows and columns?", "Flexbox", "CSS Grid", "Float", "Inline-block", "B"),
                        new Q("Which property changes the text color of an element?", "font-color", "text-color", "color", "foreground", "C"),
                        new Q("Which box model property creates space outside an element's border?", "padding", "margin", "gap", "spacing", "B"),
                        new Q("Which unit is relative to the root element font size?", "em", "px", "rem", "vh", "C"),
                        new Q("Which rule applies styles based on viewport width?", "@keyframes", "@import", "@media", "@layer", "C"))));

        seeded.add(seedCourse("React.js",
                "Create dynamic single-page applications using React components, hooks, state management, routing, and API integration.",
                thumb("1633356122544-f134324a6cee"), cWeb, f2, "Intermediate", "15 Hours",
                "https://www.youtube.com/embed/bMknfKXIFA8",
                new String[]{"Build reusable functional components", "Manage state & side effects with useState and useEffect", "Implement routing and REST API integration"},
                new String[]{"Components, JSX & Props", "Hooks & State Patterns", "Routing, Forms & Data Fetching"},
                genericQuestions("React.js",
                        new Q("Which hook manages local component state in React?", "useEffect", "useState", "useRef", "useMemo", "B"),
                        new Q("What should every item in a rendered React list have?", "id attribute", "className", "unique key prop", "ref prop", "C"),
                        new Q("Which hook runs side effects like fetching data?", "useContext", "useEffect", "useState", "useCallback", "B"),
                        new Q("How is data passed from parent to child component?", "Via state", "Via props", "Via localStorage", "Via CSS", "B"),
                        new Q("What syntax extension lets you write HTML-like code in JS?", "TypeScript", "JSX", "XML", "Handlebars", "B"))));

        seeded.add(seedCourse("Node.js",
                "Build fast, scalable backend APIs and services using Node.js, Express, middleware, authentication, and async I/O.",
                thumb("1558494949-ef010cbdcc31"), cWeb, f2, "Intermediate", "14 Hours",
                "https://www.youtube.com/embed/Oe421EPjeBE",
                new String[]{"Understand the Node.js event loop and modules", "Design REST APIs with Express middleware", "Handle errors, validation, and authentication securely"},
                new String[]{"Node Core & Event Loop", "Express Routing & Middleware", "REST APIs, Auth & Testing"},
                genericQuestions("Node.js",
                        new Q("Which engine powers Node.js?", "SpiderMonkey", "V8", "Chakra", "JVM", "B"),
                        new Q("What is npm used for?", "Compiling C++", "Managing Node packages", "Creating SQL tables", "Styling HTML", "B"),
                        new Q("Which Express method handles HTTP POST requests?", "app.send()", "app.fetch()", "app.post()", "app.push()", "C"),
                        new Q("What is Node.js middleware?", "A function with req, res, next access", "A database table", "A CSS preprocessor", "A bundler", "A"),
                        new Q("Which module reads files in Node.js?", "http", "path", "fs", "url", "C"))));

        seeded.add(seedCourse("Full Stack Web Development",
                "End-to-end engineering combining React frontend, REST backend APIs, JWT auth, relational databases, and deployment.",
                thumb("1498050108023-c5249f4df085"), cWeb, f2, "Advanced", "24 Hours",
                "https://www.youtube.com/embed/nu_pCVPKzTk",
                new String[]{"Architect full-stack web applications end to end", "Secure apps with JWT authentication and CORS", "Deploy production frontend and backend services"},
                new String[]{"Full-Stack Architecture & REST Design", "Auth, Security & State Sync", "Database Modeling & Deployment"},
                genericQuestions("Full Stack",
                        new Q("Which HTTP status code represents Created?", "200", "201", "204", "400", "B"),
                        new Q("What does CORS protect against?", "SQL injection", "Unauthorized cross-origin browser requests", "Weak passwords", "Memory leaks", "B"),
                        new Q("Which token format is commonly used for stateless auth?", "CSV", "JWT", "SVG", "FTP", "B"),
                        new Q("Which HTTP method is idempotent for full resource updates?", "POST", "PUT", "CONNECT", "TRACE", "B"),
                        new Q("Which layer persists data permanently?", "Browser DOM", "Database", "CSS", "Router", "B"))));

        // Database (3)
        seeded.add(seedCourse("SQL",
                "Master querying, joins, aggregations, subqueries, CTEs, and window functions across relational databases.",
                thumb("1544383835-bda2bc66a55d"), cDb, f3, "Beginner", "10 Hours",
                "https://www.youtube.com/embed/HXV3zeQKqGY",
                new String[]{"Write complex SELECT, JOIN, and GROUP BY queries", "Filter grouped results using HAVING", "Optimize queries using indexes and CTEs"},
                new String[]{"SQL Basics & Filtering", "Joins, Subqueries & Aggregations", "CTEs, Views & Indexes"},
                genericQuestions("SQL",
                        new Q("Which clause filters aggregated groups in SQL?", "WHERE", "HAVING", "ORDER BY", "DISTINCT", "B"),
                        new Q("Which JOIN returns only matching rows from both tables?", "LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "CROSS JOIN", "C"),
                        new Q("Which statement removes all rows and drops the table definition?", "DELETE", "TRUNCATE", "DROP TABLE", "CLEAR", "C"),
                        new Q("Which keyword prevents duplicate rows in SELECT output?", "UNIQUE", "DISTINCT", "SINGLE", "FIRST", "B"),
                        new Q("Which function counts non-NULL values?", "SUM()", "TOTAL()", "COUNT()", "LEN()", "C"))));

        seeded.add(seedCourse("MySQL",
                "Design normalized MySQL 8 schemas, enforce foreign keys, manage transactions, stored procedures, and performance tuning.",
                thumb("1551288049-bebda4e38f71"), cDb, f3, "Intermediate", "12 Hours",
                "https://www.youtube.com/embed/5OdVJbNCSso",
                new String[]{"Design normalized 3NF relational schemas", "Enforce ACID transactions with InnoDB", "Inspect and tune queries with EXPLAIN"},
                new String[]{"Schema Design & Normalization", "Transactions, Locks & InnoDB", "Indexing, EXPLAIN & Backups"},
                genericQuestions("MySQL",
                        new Q("What is the default storage engine in MySQL 8?", "MyISAM", "InnoDB", "MEMORY", "CSV", "B"),
                        new Q("Which command analyzes a query execution plan?", "DESCRIBE PLAN", "EXPLAIN", "CHECK", "ANALYZE RUN", "B"),
                        new Q("Which constraint ensures referential integrity between tables?", "CHECK", "FOREIGN KEY", "DEFAULT", "AUTO_INCREMENT", "B"),
                        new Q("Which ACID property guarantees all-or-nothing transactions?", "Atomicity", "Consistency", "Isolation", "Durability", "A"),
                        new Q("Which SQL command saves transaction changes permanently?", "SAVE", "COMMIT", "ROLLBACK", "PERSIST", "B"))));

        seeded.add(seedCourse("MongoDB",
                "Learn document database modeling, CRUD queries, indexing, and aggregation pipelines with MongoDB.",
                thumb("1605379399642-870262d3d051"), cDb, f3, "Intermediate", "11 Hours",
                "https://www.youtube.com/embed/ofme2o29ngU",
                new String[]{"Model flexible document schemas for real apps", "Perform CRUD operations and array queries", "Build analytics using aggregation pipelines"},
                new String[]{"Documents, Collections & CRUD", "Schema Design & Indexing", "Aggregation Framework & Transactions"},
                genericQuestions("MongoDB",
                        new Q("In what binary format does MongoDB store documents?", "XML", "BSON", "YAML", "CSV", "B"),
                        new Q("What is a table equivalent called in MongoDB?", "Schema", "Collection", "Bucket", "Cluster", "B"),
                        new Q("Which field uniquely identifies every MongoDB document?", "uuid", "pk", "_id", "docId", "C"),
                        new Q("Which pipeline stage filters documents in aggregation?", "$group", "$match", "$sort", "$project", "B"),
                        new Q("Which operator updates specific fields without replacing the document?", "$replace", "$set", "$put", "$write", "B"))));

        // Computer Science (4)
        seeded.add(seedCourse("Operating Systems",
                "Explore processes, threads, CPU scheduling, synchronization, deadlocks, memory paging, and file systems.",
                thumb("1518770660439-4636190af475"), cCs, f1, "Intermediate", "16 Hours",
                "https://www.youtube.com/embed/vBURTt97EkA",
                new String[]{"Compare CPU scheduling algorithms", "Prevent race conditions and deadlocks", "Understand virtual memory and paging"},
                new String[]{"Processes, Threads & Scheduling", "Synchronization & Deadlocks", "Memory Management & File Systems"},
                genericQuestions("Operating Systems",
                        new Q("Which condition is NOT required for deadlock?", "Mutual exclusion", "Hold and wait", "Preemption", "Circular wait", "C"),
                        new Q("What is a lightweight unit of execution within a process?", "Thread", "Interrupt", "Register", "Socket", "A"),
                        new Q("Which scheduling algorithm can cause starvation for long jobs?", "Round Robin", "Shortest Job First", "FIFO", "FCFS", "B"),
                        new Q("What is thrashing in virtual memory?", "Fast SSD caching", "Excessive paging reducing CPU work", "Defragmentation", "Interrupt handling", "B"),
                        new Q("Which synchronization tool uses wait() and signal()?", "Mutex only", "Semaphore", "Pipe", "Cache line", "B"))));

        seeded.add(seedCourse("Computer Networks",
                "Understand OSI & TCP/IP models, IP subnetting, DNS, HTTP/HTTPS, routing protocols, and socket communication.",
                thumb("1544197151-b959a5d00001"), cCs, f4, "Intermediate", "14 Hours",
                "https://www.youtube.com/embed/IPvYjXCsTg8",
                new String[]{"Map protocols across OSI and TCP/IP layers", "Design IPv4 subnets and CIDR blocks", "Trace DNS, TCP handshake, and TLS flows"},
                new String[]{"OSI Model, Ethernet & IP Addressing", "TCP, UDP & Transport Reliability", "DNS, HTTP/HTTPS & Routing"},
                genericQuestions("Computer Networks",
                        new Q("Which OSI layer handles logical IP addressing and routing?", "Data Link", "Network", "Transport", "Session", "B"),
                        new Q("Which protocol resolves domain names into IP addresses?", "DHCP", "DNS", "ARP", "SMTP", "B"),
                        new Q("How many steps are in the TCP connection handshake?", "2", "3", "4", "5", "B"),
                        new Q("Which port is standard for HTTPS?", "80", "22", "443", "53", "C"),
                        new Q("Which protocol is connectionless and low-overhead?", "TCP", "UDP", "SSH", "FTP", "B"))));

        seeded.add(seedCourse("Software Engineering",
                "Apply SDLC models, Agile/Scrum practices, UML design, requirements engineering, automated testing, and CI/CD.",
                thumb("1531403009284-440f080d1e12"), cCs, f1, "Intermediate", "12 Hours",
                "https://www.youtube.com/embed/O753uuutqH8",
                new String[]{"Run iterative delivery with Agile and Scrum", "Translate requirements into modular UML designs", "Ensure quality with unit, integration, and CI tests"},
                new String[]{"SDLC, Agile & Requirements", "Architecture, UML & Design Patterns", "Testing, Code Review & CI/CD"},
                genericQuestions("Software Engineering",
                        new Q("Which Scrum artifact tracks remaining work in a Sprint?", "Roadmap", "Sprint Backlog", "Gantt Chart", "SRS", "B"),
                        new Q("Which principle states a class should have only one reason to change?", "OCP", "SRP", "DIP", "ISP", "B"),
                        new Q("Testing individual functions or classes in isolation is called?", "System testing", "Unit testing", "UAT", "Stress testing", "B"),
                        new Q("What does CI stand for in CI/CD?", "Code Inspection", "Continuous Integration", "Central Interface", "Cloud Install", "B"),
                        new Q("Which diagram shows object interactions over time?", "ER Diagram", "Sequence Diagram", "Pie Chart", "Use Case List", "B"))));

        seeded.add(seedCourse("Cybersecurity",
                "Protect systems and web apps with threat modeling, OWASP Top 10 defense, cryptography, IAM, and incident response.",
                thumb("1550751827-4bd374c3f58b"), cCs, f4, "Intermediate", "15 Hours",
                "https://www.youtube.com/embed/inWWhr5tnEA",
                new String[]{"Apply the CIA triad in system design", "Prevent SQLi, XSS, and CSRF vulnerabilities", "Use hashing, encryption, and MFA effectively"},
                new String[]{"Security Fundamentals & Cryptography", "OWASP Web Security & IAM", "Network Defense & Incident Response"},
                genericQuestions("Cybersecurity",
                        new Q("What does CIA stand for in information security?", "Control, Integrity, Access", "Confidentiality, Integrity, Availability", "Cyber, Identity, Audit", "Cache, Index, Auth", "B"),
                        new Q("Which technique defends best against SQL Injection?", "String concatenation", "Parameterized queries", "Client-side validation only", "Hiding URLs", "B"),
                        new Q("Which algorithm is recommended for storing passwords?", "MD5", "SHA-1", "BCrypt", "Base64", "C"),
                        new Q("What does XSS stand for?", "External Style Sheet", "Cross-Site Scripting", "Extended Secure Socket", "XML Schema Sync", "B"),
                        new Q("Which control verifies identity using two or more factors?", "NAT", "MFA", "DNSSEC", "RAID", "B"))));

        // Data and AI (4)
        seeded.add(seedCourse("Data Science",
                "Turn raw datasets into actionable insights using Python, NumPy, Pandas, exploratory analysis, and visualization.",
                thumb("1551288049-bebda4e38f71"), cAi, f3, "Intermediate", "18 Hours",
                "https://www.youtube.com/embed/ua-CiDNNj30",
                new String[]{"Clean, reshape, and analyze tabular data with Pandas", "Apply descriptive and inferential statistics", "Tell compelling data stories with charts"},
                new String[]{"Data Wrangling with NumPy & Pandas", "Statistics & Exploratory Analysis", "Data Visualization & Reporting"},
                genericQuestions("Data Science",
                        new Q("Which Python library provides DataFrames for tabular analysis?", "Flask", "Pandas", "Django", "Pygame", "B"),
                        new Q("Which statistic is least affected by extreme outliers?", "Mean", "Median", "Range", "Variance", "B"),
                        new Q("What is EDA in Data Science?", "Error Driven API", "Exploratory Data Analysis", "Encoded Data Array", "External Data Access", "B"),
                        new Q("Which plot is best to inspect a numeric distribution?", "Pie chart", "Histogram", "Map", "Venn diagram", "B"),
                        new Q("What does handling missing values typically involve?", "Dropping or imputing", "Ignoring always", "Encrypting rows", "Sorting alphabetically", "A"))));

        seeded.add(seedCourse("Machine Learning",
                "Build predictive models with supervised and unsupervised learning, feature engineering, evaluation, and tuning.",
                thumb("1555949963-aa79dcee981c"), cAi, f3, "Advanced", "20 Hours",
                "https://www.youtube.com/embed/NWONeJKn6kc",
                new String[]{"Train regression, classification, and clustering models", "Prevent overfitting with cross-validation", "Evaluate models with precision, recall, F1, and ROC-AUC"},
                new String[]{"Supervised Learning & Feature Engineering", "Model Evaluation & Regularization", "Unsupervised Learning & Pipelines"},
                genericQuestions("Machine Learning",
                        new Q("Which problem occurs when a model memorizes training data?", "Underfitting", "Overfitting", "Normalization", "Batching", "B"),
                        new Q("K-Means is an example of which type of learning?", "Supervised", "Unsupervised", "Reinforcement", "Rule-based", "B"),
                        new Q("Which metric balances precision and recall?", "MSE", "F1-Score", "R-squared", "Silhouette", "B"),
                        new Q("Splitting data into train and test sets helps measure?", "Generalization", "File size", "Syntax errors", "Disk speed", "A"),
                        new Q("Which algorithm is commonly used for binary classification?", "Logistic Regression", "K-Means", "PCA", "Apriori", "A"))));

        seeded.add(seedCourse("Artificial Intelligence",
                "Explore search algorithms, knowledge representation, neural networks, NLP, and responsible generative AI systems.",
                thumb("1677442136019-21780ecad995"), cAi, f3, "Advanced", "18 Hours",
                "https://www.youtube.com/embed/JMUxmLyrhSk",
                new String[]{"Formulate AI problems using state-space search", "Understand neural networks and transformers", "Design safe and reliable AI applications"},
                new String[]{"Search, Planning & Reasoning", "Neural Networks & Deep Learning", "NLP, LLMs & AI Ethics"},
                genericQuestions("Artificial Intelligence",
                        new Q("Which algorithm uses a heuristic f(n) = g(n) + h(n)?", "BFS", "DFS", "A* Search", "Bubble Sort", "C"),
                        new Q("What architecture powers modern Large Language Models?", "Decision Tree", "Transformer", "K-NN", "Naive Bayes", "B"),
                        new Q("What triggers non-linearity inside neural network neurons?", "Activation function", "Foreign key", "Compiler flag", "IP packet", "A"),
                        new Q("Which technique updates neural network weights via gradients?", "Backpropagation", "Hashing", "Indexing", "Tokenizing", "A"),
                        new Q("AI fairness and transparency are part of?", "Minification", "Responsible AI", "Overclocking", "Sharding", "B"))));

        seeded.add(seedCourse("Data Analytics",
                "Drive business decisions with KPI design, spreadsheets, SQL dashboards, cohort analysis, and executive storytelling.",
                thumb("1460925895917-afdab827c52f"), cAi, f3, "Beginner", "12 Hours",
                "https://www.youtube.com/embed/r-uOLxNrNk8",
                new String[]{"Define measurable KPIs and business metrics", "Build interactive dashboards and pivot views", "Communicate insights clearly to stakeholders"},
                new String[]{"Analytics Lifecycle & KPI Design", "SQL & Spreadsheet Analysis", "Dashboards & Executive Storytelling"},
                genericQuestions("Data Analytics",
                        new Q("What does KPI stand for?", "Key Performance Indicator", "Kernel Process Index", "Known Packet Input", "Key Python Import", "A"),
                        new Q("Which analysis tracks user behavior across signup groups over time?", "Cohort analysis", "Packet sniffing", "DNS lookup", "Sorting", "A"),
                        new Q("Which chart best shows a trend over time?", "Line chart", "Pie chart", "Radar chart", "Venn diagram", "A"),
                        new Q("What does A/B testing compare?", "Two variants statistically", "Two database engines", "Two passwords", "Two CSS files", "A"),
                        new Q("Which metric tracks the percentage of customers who stop using a service?", "CTR", "Churn rate", "ROI", "Latency", "B"))));

        // Other Technologies (2)
        seeded.add(seedCourse("Cloud Computing",
                "Master cloud architecture fundamentals: IaaS, PaaS, SaaS, virtualization, containers, scaling, and reliability.",
                thumb("1451187580459-43490279c0fa"), cOther, f4, "Beginner", "10 Hours",
                "https://www.youtube.com/embed/2LaAJq1lB1Q",
                new String[]{"Compare IaaS, PaaS, and SaaS service models", "Design elastic, fault-tolerant architectures", "Understand containers, load balancers, and SLAs"},
                new String[]{"Cloud Service & Deployment Models", "Virtualization, Containers & Scaling", "Cost Optimization & Reliability"},
                genericQuestions("Cloud Computing",
                        new Q("Which model gives the customer control over OS and runtime?", "SaaS", "PaaS", "IaaS", "FaaS", "C"),
                        new Q("Adding more instances to handle load is called?", "Vertical scaling", "Horizontal scaling", "Normalization", "Caching", "B"),
                        new Q("Which cloud benefit avoids large upfront hardware purchases?", "CapEx", "Pay-as-you-go OpEx", "Vendor lock-in", "Manual provisioning", "B"),
                        new Q("What does SLA stand for?", "Server Load API", "Service Level Agreement", "System Log Archive", "Secure Link Access", "B"),
                        new Q("Which tool packages an app with its dependencies into containers?", "Docker", "Notepad", "GitHub Pages", "Excel", "A"))));

        seeded.add(seedCourse("AWS Fundamentals",
                "Get hands-on with Amazon Web Services: IAM, EC2, S3, RDS, VPC, Lambda, CloudWatch, and best-practice security.",
                thumb("1607799279861-4dd421887fb3"), cOther, f4, "Intermediate", "14 Hours",
                "https://www.youtube.com/embed/SOTamWNgDKc",
                new String[]{"Configure secure IAM roles and least-privilege policies", "Launch EC2, S3, and RDS workloads confidently", "Monitor and optimize AWS resources with CloudWatch"},
                new String[]{"IAM, Regions & Core Networking (VPC)", "Compute & Storage (EC2, S3, Lambda)", "Databases, Monitoring & Cost Control"},
                genericQuestions("AWS Fundamentals",
                        new Q("Which AWS service provides object storage?", "EC2", "S3", "RDS", "IAM", "B"),
                        new Q("Which service manages user permissions and roles?", "IAM", "S3", "Route 53", "EBS", "A"),
                        new Q("Which AWS service runs serverless code without provisioning servers?", "EC2", "Lambda", "VPC", "CloudTrail", "B"),
                        new Q("What is an isolated virtual network inside AWS called?", "Subnet", "VPC", "AMI", "ELB", "B"),
                        new Q("Which service collects metrics, logs, and alarms?", "CloudWatch", "S3 Glacier", "RDS", "SNS", "A"))));

        // Sample Enrollments, Progress, Exam Result & Certificate for Demo Student (Rohan)
        Course pyCourse = seeded.get(0);
        Course jsCourse = seeded.get(4);
        Course reactCourse = seeded.get(8);
        Course sqlCourse = seeded.get(11);

        // Complete Python course + pass exam + earn certificate for student@lmsacademy.com
        enrollAndComplete(s1, pyCourse, 100.0, true, true);
        // Partial progress on JS & React
        enrollAndComplete(s1, jsCourse, 50.0, false, false);
        enrollAndComplete(s1, reactCourse, 33.3, false, false);

        // Sample enrollments for Ananya & Liam
        enrollAndComplete(s2, seeded.get(18), 100.0, true, true); // Data Science
        enrollAndComplete(s2, sqlCourse, 50.0, false, false);
        enrollAndComplete(s3, seeded.get(23), 33.3, false, false); // AWS Fundamentals

        log.info("Seeded {} courses, {} exams, {} users.",
                courseRepository.count(), examRepository.count(), userRepository.count());
    }

    private Role ensureRole(RoleName name) {
        return roleRepository.findByName(name).orElseGet(() -> roleRepository.save(new Role(name)));
    }

    private Category ensureCategory(String name, String desc, String icon) {
        return categoryRepository.findByNameIgnoreCase(name)
                .orElseGet(() -> categoryRepository.save(new Category(name, desc, icon)));
    }

    private User createUserIfMissing(String name, String email, String rawPass, String phone, Role role) {
        return userRepository.findByEmail(email).orElseGet(() -> {
            User u = new User();
            u.setFullName(name);
            u.setEmail(email);
            u.setPassword(passwordEncoder.encode(rawPass));
            u.setPhone(phone);
            u.setRole(role);
            u.setActive(true);
            return userRepository.save(u);
        });
    }

    private Faculty createFacultyIfMissing(String name, String email, String rawPass, String phone,
                                           String dept, String desig, String exp, String bio, Role role) {
        return facultyRepository.findByUser_Email(email).orElseGet(() -> {
            User u = createUserIfMissing(name, email, rawPass, phone, role);
            Faculty f = new Faculty();
            f.setUser(u);
            f.setDepartment(dept);
            f.setDesignation(desig);
            f.setExpertise(exp);
            f.setBio(bio);
            return facultyRepository.save(f);
        });
    }

    private Student createStudentIfMissing(String name, String email, String rawPass, String phone,
                                           String enrollNo, String edu, Role role) {
        return studentRepository.findByUser_Email(email).orElseGet(() -> {
            User u = createUserIfMissing(name, email, rawPass, phone, role);
            Student s = new Student();
            s.setUser(u);
            s.setEnrollmentNumber(enrollNo);
            s.setEducationLevel(edu);
            s.setJoinedDate(LocalDate.now().minusMonths(2));
            return studentRepository.save(s);
        });
    }

    private Course seedCourse(String title, String desc, String thumb, Category cat, Faculty faculty,
                              String diff, String dur, String videoUrl,
                              String[] objectives, String[] moduleTitles, List<Q> questions) {
        Course c = new Course();
        c.setTitle(title);
        c.setDescription(desc);
        c.setThumbnailUrl(thumb);
        c.setCategory(cat);
        c.setFaculty(faculty);
        c.setDifficulty(diff);
        c.setDuration(dur);
        c.setObjectives(String.join("\n", objectives));
        c.setSyllabus(String.join("\n", moduleTitles));
        c.setPublished(true);
        c = courseRepository.save(c);

        int lessonCounter = 1;
        for (int i = 0; i < moduleTitles.length; i++) {
            CourseModule m = new CourseModule();
            m.setCourse(c);
            m.setTitle("Module " + (i + 1) + ": " + moduleTitles[i]);
            m.setDescription("Structured lessons, walkthroughs, transcripts, and study notes covering " + moduleTitles[i] + ".");
            m.setOrderIndex(i + 1);
            m = moduleRepository.save(m);

            for (int j = 0; j < 2; j++) {
                Lesson l = new Lesson();
                l.setModule(m);
                l.setTitle(lessonCounter + ". " + (j == 0 ? "Core Concepts — " : "Applied Practice — ") + moduleTitles[i]);
                l.setDescription("In this lesson, we explore essential techniques in " + title + " focusing on " + moduleTitles[i] + ".");
                l.setVideoUrl(videoUrl);
                l.setTranscript(buildTranscript(title, moduleTitles[i], j == 0));
                l.setNotes(buildNotes(title, moduleTitles[i], objectives));
                l.setDuration((14 + (i * 4) + (j * 5)) + " min");
                l.setOrderIndex(j + 1);
                lessonRepository.save(l);
                lessonCounter++;
            }
        }

        // Seed course final exam
        Exam exam = new Exam();
        exam.setCourse(c);
        exam.setTitle(title + " Final Assessment");
        exam.setDescription("Evaluate your mastery of " + title + ". Score at least 60% to pass and unlock your certificate.");
        exam.setDurationMinutes(15);
        int totalMarks = questions.size() * 20;
        exam.setTotalMarks(totalMarks);
        exam.setPassingMarks((int) Math.ceil(totalMarks * 0.6));
        exam.setActive(true);
        exam = examRepository.save(exam);

        for (Q qd : questions) {
            Question q = new Question();
            q.setExam(exam);
            q.setQuestionText(qd.text);
            q.setOptionA(qd.a);
            q.setOptionB(qd.b);
            q.setOptionC(qd.c);
            q.setOptionD(qd.d);
            q.setCorrectOption(qd.correct);
            q.setMarks(20);
            questionRepository.save(q);
        }

        return c;
    }

    private void enrollAndComplete(Student s, Course c, double pct, boolean passExam, boolean issueCert) {
        if (enrollmentRepository.existsByStudent_IdAndCourse_Id(s.getId(), c.getId())) return;
        Enrollment e = new Enrollment();
        e.setStudent(s);
        e.setCourse(c);
        e.setEnrolledAt(LocalDateTime.now().minusDays(14));
        e.setCompletionPercent(pct);
        e.setCompleted(pct >= 100.0);
        if (e.isCompleted()) e.setCompletedAt(LocalDateTime.now().minusDays(2));
        enrollmentRepository.save(e);

        List<Lesson> allLessons = lessonRepository.findByModule_Course_IdOrderByModule_OrderIndexAscOrderIndexAsc(c.getId());
        int toMark = (int) Math.round(allLessons.size() * (pct / 100.0));
        for (int i = 0; i < Math.min(toMark, allLessons.size()); i++) {
            LessonProgress lp = new LessonProgress();
            lp.setStudent(s);
            lp.setLesson(allLessons.get(i));
            lp.setCompleted(true);
            lp.setCompletedAt(LocalDateTime.now().minusDays(Math.max(1, 10 - i)));
            progressRepository.save(lp);
        }

        if (passExam) {
            List<Exam> exams = examRepository.findByCourse_Id(c.getId());
            if (!exams.isEmpty()) {
                Exam exam = exams.get(0);
                ExamAttempt att = new ExamAttempt();
                att.setStudent(s);
                att.setExam(exam);
                att.setStartedAt(LocalDateTime.now().minusDays(2).minusMinutes(12));
                att.setSubmittedAt(LocalDateTime.now().minusDays(2));
                att.setSubmitted(true);
                att.setAnswersJson("{}");
                att = attemptRepository.save(att);

                int qCount = (int) questionRepository.countByExam_Id(exam.getId());
                ExamResult res = new ExamResult();
                res.setAttempt(att);
                res.setStudent(s);
                res.setExam(exam);
                res.setTotalMarks(exam.getTotalMarks());
                res.setObtainedMarks(Math.max(20, exam.getTotalMarks() - 20));
                res.setPercentage(80.0);
                res.setCorrectCount(Math.max(1, qCount - 1));
                res.setTotalQuestions(qCount);
                res.setPassed(true);
                res.setEvaluatedAt(LocalDateTime.now().minusDays(2));
                resultRepository.save(res);

                if (issueCert && certificateRepository.findByStudent_IdAndCourse_Id(s.getId(), c.getId()).isEmpty()) {
                    Certificate cert = new Certificate();
                    cert.setCertificateCode("LMSA-2026-" + c.getId() + "-" + s.getEnrollmentNumber().substring(s.getEnrollmentNumber().length() - 6));
                    cert.setStudent(s);
                    cert.setCourse(c);
                    cert.setIssuedDate(LocalDate.now().minusDays(2));
                    cert.setFinalScorePercent(80.0);
                    certificateRepository.save(cert);
                }
            }
        }
    }

    private String thumb(String unsplashId) {
        return "https://images.unsplash.com/photo-" + unsplashId + "?auto=format&fit=crop&w=800&q=80";
    }

    private String buildTranscript(String course, String module, boolean isConcept) {
        if (isConcept) {
            return String.format(
                    "[00:00] Welcome back to %s at LMS Academy. In this session, we dive into %s.\n\n" +
                    "[01:25] Before writing any code or configuring tools, let's clarify the problem this module solves. " +
                    "Modern teams rely on repeatable patterns so systems stay readable, testable, and scalable.\n\n" +
                    "[04:40] Notice how core concepts connect directly to real-world production architectures. " +
                    "Take a moment to review the diagram and trace each step carefully.\n\n" +
                    "[09:15] Key pitfall to avoid: skipping fundamentals and jumping straight into abstractions. " +
                    "When you understand what happens underneath, debugging becomes dramatically faster.\n\n" +
                    "[13:30] Summary: review the study notes below, then move to the applied practice lesson to reinforce every concept.",
                    course, module);
        }
        return String.format(
                "[00:00] Welcome to the applied practice walkthrough for %s (%s).\n\n" +
                "[01:10] Let's break down the requirements step by step and build a clean, working solution from scratch.\n\n" +
                "[05:20] Here we validate edge cases, verify outputs, and refactor repetitive logic into clean reusable units.\n\n" +
                "[11:05] Pro tip: practice recreating this workflow without looking at the solution. " +
                "That builds true muscle memory for projects and technical assessments.\n\n" +
                "[16:00] Once complete, mark this lesson as finished to update your LMS Academy progress tracker!",
                course, module);
    }

    private String buildNotes(String course, String module, String[] objectives) {
        StringBuilder sb = new StringBuilder();
        sb.append("KEY STUDY NOTES — ").append(course.toUpperCase()).append("\n");
        sb.append("Module Focus: ").append(module).append("\n\n");
        sb.append("Learning Checklist:\n");
        for (String o : objectives) {
            sb.append("• ").append(o).append("\n");
        }
        sb.append("\nPractice Reminder:\n");
        sb.append("• Review the video transcript timestamps for quick revision before taking the final exam.\n");
        sb.append("• Complete all 6 lessons in this course (100% progress) and pass the Final Assessment to unlock your downloadable PDF Certificate.");
        return sb.toString();
    }

    private record Q(String text, String a, String b, String c, String d, String correct) {}

    private List<Q> genericQuestions(String topic, Q... qs) {
        return List.of(qs);
    }

    private List<Q> pythonQuestions() {
        return List.of(
                new Q("Which keyword defines a function in Python?", "func", "define", "def", "function", "C"),
                new Q("Which data type is immutable in Python?", "list", "dict", "set", "tuple", "D"),
                new Q("What is the output of len({'a': 1, 'b': 2})?", "1", "2", "4", "Error", "B"),
                new Q("Which keyword handles exceptions in a try block?", "catch", "except", "rescue", "error", "B"),
                new Q("Which syntax creates a list comprehension of squares for x in range(5)?", "[x*x for x in range(5)]", "{x*x: range(5)}", "list(x^2)", "(x*x in range(5))", "A")
        );
    }

    private List<Q> javaQuestions() {
        return List.of(
                new Q("Which keyword prevents a class from being subclassed in Java?", "static", "abstract", "final", "private", "C"),
                new Q("Which collection maintains unique elements with no guaranteed order?", "ArrayList", "HashSet", "LinkedList", "Vector", "B"),
                new Q("What does JVM stand for?", "Java Variable Manager", "Java Virtual Machine", "Java Visual Module", "Java Version Manager", "B"),
                new Q("Which interface provides the stream() method on lists?", "Collection", "Serializable", "Runnable", "Comparable", "A"),
                new Q("Which block executes regardless of whether an exception occurs?", "catch", "throw", "finally", "try", "C")
        );
    }
}

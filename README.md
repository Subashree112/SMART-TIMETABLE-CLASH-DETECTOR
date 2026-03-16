# Smart Timetable Management System

A web-based university timetable management system built with Spring Boot and MySQL.

## Prerequisites
- **Java 17** or higher
- **MySQL** installed and running
- **Maven** (optional, recommended for CLI)

## Setup Instructions

### 1. Database Setup
- Open MySQL Workbench or your preferred MySQL client.
- Create a database named `smart_timetable`:
  ```sql
  CREATE DATABASE smart_timetable;
  ```
- The application is configured to use:
    - **Username**: `root`
    - **Password**: `root`
    - (You can change these in `src/main/resources/application.properties`)

### 2. Running the Application
#### Using an IDE (IntelliJ / Eclipse / VS Code)
- Import the project as a Maven project.
- Locate `src/main/java/com/smart/timetable/TimetableApplication.java`.
- Right-click and select **Run**.

#### Using Command Line
If you have Maven installed:
```bash
mvn spring-boot:run
```

### 3. Accessing the System
- Once the application starts, open your browser and go to:
  `http://localhost:8080`
- **Initial Credentials (Admin)**:
    - **Username**: `admin`
    - **Password**: `admin123`

## Features
- **Authentication**: Secure login/logout for administrators.
- **Auto Seeding**: On first run, the system automatically populates teachers, rooms, and years.
- **Clash Detection**: Prevents teacher, room, and section overlaps.
- **Modern UI**: Clean, glassmorphic dashboard with filtering.
- **PDF Export**: Generate professional timetable reports.

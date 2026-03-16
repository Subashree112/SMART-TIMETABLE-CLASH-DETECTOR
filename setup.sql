-- Create the database for Smart Timetable Management System
CREATE DATABASE IF NOT EXISTS smart_timetable;

-- Use the database
USE smart_timetable;

-- The tables will be automatically created by Spring Boot (JPA)
-- due to 'spring.jpa.hibernate.ddl-auto=update' in application.properties.
-- However, if you need to manually see the schema, 
-- Spring Boot will generate it on first run.

-- Optional: Create a user if you don't want to use root
-- CREATE USER 'timetable_user'@'localhost' IDENTIFIED BY 'password123';
-- GRANT ALL PRIVILEGES ON smart_timetable.* TO 'timetable_user'@'localhost';
-- FLUSH PRIVILEGES;

echo "Database 'smart_timetable' created successfully.";

-- Drop existing database if exists
DROP DATABASE IF EXISTS mountzion_connect;

-- Create database
CREATE DATABASE mountzion_connect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mountzion_connect;

-- ========== USERS TABLE ==========
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE,
  phone VARCHAR(20),
  role ENUM('faculty', 'hod', 'admin', 'super_admin') NOT NULL DEFAULT 'faculty',
  dept VARCHAR(50),
  password_hash VARCHAR(255),
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_dept (dept)
);

-- ========== STUDENTS TABLE ==========
CREATE TABLE students (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  reg_no VARCHAR(20) UNIQUE NOT NULL,
  dept VARCHAR(50) NOT NULL,
  section VARCHAR(10),
  year INT NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(100),
  parent_phone VARCHAR(20),
  parent_name VARCHAR(100),
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_dept (dept),
  INDEX idx_reg_no (reg_no),
  INDEX idx_year (year)
);

-- ========== LOGIN LOGS TABLE ==========
CREATE TABLE login_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  logout_time TIMESTAMP NULL,
  ip_address VARCHAR(50),
  device_info VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_user (user_id),
  INDEX idx_date (DATE(login_time))
);

-- ========== SCHEDULES TABLE ==========
CREATE TABLE schedules (
  id INT PRIMARY KEY AUTO_INCREMENT,
  faculty_id INT NOT NULL,
  class_name VARCHAR(100) NOT NULL,
  dept VARCHAR(50) NOT NULL,
  day VARCHAR(20),
  period INT,
  start_time TIME,
  end_time TIME,
  room VARCHAR(50),
  section VARCHAR(10),
  status ENUM('active', 'pending_change', 'rejected') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (faculty_id) REFERENCES users(id),
  INDEX idx_faculty (faculty_id),
  INDEX idx_dept (dept),
  INDEX idx_day (day)
);

-- ========== ATTENDANCE RECORDS TABLE ==========
CREATE TABLE attendance_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  record_id VARCHAR(50) UNIQUE,
  class_id INT,
  class_name VARCHAR(100),
  faculty_id INT NOT NULL,
  faculty_name VARCHAR(100),
  dept VARCHAR(50),
  day VARCHAR(20),
  period INT,
  room VARCHAR(50),
  start_time TIME,
  end_time TIME,
  scheduled_time TIME,
  submitted_time TIME,
  submitted_at DATETIME,
  is_late BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (faculty_id) REFERENCES users(id),
  INDEX idx_date (DATE(submitted_at)),
  INDEX idx_dept (dept),
  INDEX idx_faculty (faculty_id),
  INDEX idx_record (record_id)
);

-- ========== ATTENDANCE DETAILS TABLE ==========
CREATE TABLE attendance_details (
  id INT PRIMARY KEY AUTO_INCREMENT,
  attendance_record_id INT NOT NULL,
  student_id INT NOT NULL,
  status ENUM('present', 'absent', 'late') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (attendance_record_id) REFERENCES attendance_records(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES students(id),
  INDEX idx_record (attendance_record_id),
  INDEX idx_student (student_id)
);

-- ========== ABSENTEE RECORDS TABLE ==========
CREATE TABLE absentee_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT NOT NULL,
  attendance_detail_id INT NOT NULL,
  dept VARCHAR(50),
  date DATE,
  phone VARCHAR(20),
  parent_phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (attendance_detail_id) REFERENCES attendance_details(id) ON DELETE CASCADE,
  INDEX idx_student (student_id),
  INDEX idx_date (date),
  INDEX idx_dept (dept)
);

-- ========== ATTENDANCE PDFS TABLE ==========
CREATE TABLE attendance_pdfs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  attendance_record_id INT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500),
  file_size INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (attendance_record_id) REFERENCES attendance_records(id) ON DELETE CASCADE,
  INDEX idx_date (DATE(created_at))
);

-- ========== ANALYTICS SNAPSHOTS TABLE ==========
CREATE TABLE analytics_snapshots (
  id INT PRIMARY KEY AUTO_INCREMENT,
  snapshot_type ENUM('daily', 'monthly', 'yearly'),
  snapshot_date DATE,
  dept VARCHAR(50),
  year INT,
  total_classes INT,
  total_students_marked INT,
  total_present INT,
  total_absent INT,
  total_late INT,
  avg_attendance_percent DECIMAL(5,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_date (snapshot_date),
  INDEX idx_dept (dept)
);

-- ========== FACULTY PERFORMANCE TABLE ==========
CREATE TABLE faculty_performance (
  id INT PRIMARY KEY AUTO_INCREMENT,
  faculty_id INT NOT NULL,
  month DATE,
  on_time_submissions INT DEFAULT 0,
  late_submissions INT DEFAULT 0,
  total_submissions INT DEFAULT 0,
  avg_attendance_percent DECIMAL(5,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (faculty_id) REFERENCES users(id),
  INDEX idx_faculty_month (faculty_id, month)
);

-- ========== AUDIT LOGS TABLE ==========
CREATE TABLE audit_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  action VARCHAR(255),
  entity_type VARCHAR(50),
  entity_id INT,
  old_value LONGTEXT,
  new_value LONGTEXT,
  ip_address VARCHAR(50),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_timestamp (timestamp),
  INDEX idx_user (user_id)
);

-- ========== INSERT TEST DATA ==========

-- INSERT USERS
INSERT INTO users (name, email, phone, role, dept, password_hash, status) VALUES
-- Super Admin
('Admin User', 'admin@mountzion.edu', '9000000000', 'super_admin', 'ADMIN', '$2b$10$admin_hash_here', 'active'),

-- Faculty - CSE
('Dr. Rajesh Kumar', 'rajesh.kumar@mountzion.edu', '9100000001', 'faculty', 'CSE', '$2b$10$faculty_hash_here', 'active'),
('Prof. Neha Sharma', 'neha.sharma@mountzion.edu', '9100000002', 'faculty', 'CSE', '$2b$10$faculty_hash_here', 'active'),

-- Faculty - IT
('Prof. Anitha Sharma', 'anitha.sharma@mountzion.edu', '9100000003', 'faculty', 'IT', '$2b$10$faculty_hash_here', 'active'),
('Dr. Karthik Dutta', 'karthik.dutta@mountzion.edu', '9100000004', 'faculty', 'IT', '$2b$10$faculty_hash_here', 'active'),

-- Faculty - AI&DS
('Dr. Vikram Singh', 'vikram.singh@mountzion.edu', '9100000005', 'faculty', 'AI&DS', '$2b$10$faculty_hash_here', 'active'),
('Prof. Nisha Kumar', 'nisha.kumar@mountzion.edu', '9100000006', 'faculty', 'AI&DS', '$2b$10$faculty_hash_here', 'active'),

-- HOD Users
('HOD CSE', 'hod.cse@mountzion.edu', '9200000001', 'hod', 'CSE', '$2b$10$hod_hash_here', 'active'),
('HOD IT', 'hod.it@mountzion.edu', '9200000002', 'hod', 'IT', '$2b$10$hod_hash_here', 'active'),
('HOD AI&DS', 'hod.aidas@mountzion.edu', '9200000003', 'hod', 'AI&DS', '$2b$10$hod_hash_here', 'active');

-- INSERT STUDENTS (Sample)
INSERT INTO students (name, reg_no, dept, section, year, phone, email, parent_phone, parent_name, status) VALUES
('Aarav Patel', 'CSE001', 'CSE', 'A', 1, '9300000001', 'aarav@student.edu', '9400000001', 'Parent 1', 'active'),
('Bhavna Singh', 'CSE002', 'CSE', 'A', 1, '9300000002', 'bhavna@student.edu', '9400000002', 'Parent 2', 'active'),
('Chitra Verma', 'CSE003', 'CSE', 'A', 1, '9300000003', 'chitra@student.edu', '9400000003', 'Parent 3', 'active'),
('Aditya Kumar', 'IT001', 'IT', 'A', 1, '9300000004', 'aditya@student.edu', '9400000004', 'Parent 4', 'active'),
('Deepak Sharma', 'IT002', 'IT', 'A', 1, '9300000005', 'deepak@student.edu', '9400000005', 'Parent 5', 'active'),
('Ekta Patel', 'AIDAS001', 'AI&DS', 'A', 1, '9300000006', 'ekta@student.edu', '9400000006', 'Parent 6', 'active');

-- Create index for better query performance
CREATE INDEX idx_attendance_student_date ON attendance_details(student_id, DATE(created_at));
CREATE INDEX idx_schedule_faculty_day ON schedules(faculty_id, day);

COMMIT;

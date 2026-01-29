-- SQL Server Setup Script for Mount Zion Connect
-- SQL Server Setup Script for Mount Zion Connect
-- Connection info: Server=103.207.1.91; Database=cse9430; User=mzcet; Password=Mzcet@1234
-- This script will create the login/user if missing, recreate the database, and set up schema.

-- Ensure we're on master to manage server-level objects
USE master;
GO

-- Create server login for 'mzcet' if it does not exist
IF NOT EXISTS (SELECT * FROM sys.server_principals WHERE name = 'mzcet')
BEGIN
    CREATE LOGIN [mzcet] WITH PASSWORD = 'Mzcet@1234', CHECK_POLICY = OFF;
END
GO

-- Drop existing database if exists
IF EXISTS (SELECT * FROM sys.databases WHERE name = 'cse9430')
BEGIN
    ALTER DATABASE [cse9430] SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE [cse9430];
END
GO

-- Create the database
CREATE DATABASE [cse9430];
GO

-- Create database user mapped to login and grant db_owner
USE [cse9430];
GO

IF NOT EXISTS (SELECT * FROM sys.database_principals WHERE name = 'mzcet')
BEGIN
    CREATE USER [mzcet] FOR LOGIN [mzcet];
    EXEC sp_addrolemember 'db_owner', 'mzcet';
END
GO

-- ========== USERS TABLE ==========
CREATE TABLE users (
    id INT PRIMARY KEY IDENTITY(1,1),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20),
    role VARCHAR(20) NOT NULL DEFAULT 'faculty' 
        CHECK (role IN ('faculty', 'hod', 'admin', 'super_admin')),
    dept VARCHAR(50),
    password_hash VARCHAR(255),
    status VARCHAR(20) DEFAULT 'active' 
        CHECK (status IN ('active', 'inactive')),
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE(),
);

CREATE INDEX idx_email ON users(email);
CREATE INDEX idx_role ON users(role);
CREATE INDEX idx_dept ON users(dept);
GO

-- ========== STUDENTS TABLE ==========
CREATE TABLE students (
    id INT PRIMARY KEY IDENTITY(1,1),
    name VARCHAR(100) NOT NULL,
    reg_no VARCHAR(20) UNIQUE NOT NULL,
    dept VARCHAR(50) NOT NULL,
    section VARCHAR(10),
    year INT NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(100),
    parent_phone VARCHAR(20),
    parent_name VARCHAR(100),
    status VARCHAR(20) DEFAULT 'active' 
        CHECK (status IN ('active', 'inactive')),
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE()
);

CREATE INDEX idx_dept ON students(dept);
CREATE INDEX idx_reg_no ON students(reg_no);
CREATE INDEX idx_year ON students(year);
GO

-- ========== LOGIN LOGS TABLE ==========
CREATE TABLE login_logs (
    id INT PRIMARY KEY IDENTITY(1,1),
    user_id INT NOT NULL,
    login_time DATETIME DEFAULT GETDATE(),
    logout_time DATETIME NULL,
    ip_address VARCHAR(50),
    device_info VARCHAR(255),
    created_at DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX idx_user ON login_logs(user_id);
CREATE INDEX idx_date ON login_logs(CAST(login_time AS DATE));
GO

-- ========== SCHEDULES TABLE ==========
CREATE TABLE schedules (
    id INT PRIMARY KEY IDENTITY(1,1),
    faculty_id INT NOT NULL,
    class_name VARCHAR(100) NOT NULL,
    dept VARCHAR(50) NOT NULL,
    day VARCHAR(20),
    period INT,
    start_time TIME,
    end_time TIME,
    room VARCHAR(50),
    section VARCHAR(10),
    status VARCHAR(20) DEFAULT 'active' 
        CHECK (status IN ('active', 'pending_change', 'rejected')),
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (faculty_id) REFERENCES users(id)
);

CREATE INDEX idx_faculty ON schedules(faculty_id);
CREATE INDEX idx_dept ON schedules(dept);
CREATE INDEX idx_day ON schedules(day);
GO

-- ========== ATTENDANCE RECORDS TABLE ==========
CREATE TABLE attendance_records (
    id INT PRIMARY KEY IDENTITY(1,1),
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
    is_late BIT DEFAULT 0,
    created_at DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (faculty_id) REFERENCES users(id)
);

CREATE INDEX idx_date ON attendance_records(CAST(submitted_at AS DATE));
CREATE INDEX idx_dept ON attendance_records(dept);
CREATE INDEX idx_faculty ON attendance_records(faculty_id);
CREATE INDEX idx_record ON attendance_records(record_id);
GO

-- ========== ATTENDANCE DETAILS TABLE ==========
CREATE TABLE attendance_details (
    id INT PRIMARY KEY IDENTITY(1,1),
    attendance_record_id INT NOT NULL,
    student_id INT NOT NULL,
    status VARCHAR(20) NOT NULL 
        CHECK (status IN ('present', 'absent', 'late')),
    created_at DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (attendance_record_id) REFERENCES attendance_records(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE INDEX idx_record ON attendance_details(attendance_record_id);
CREATE INDEX idx_student ON attendance_details(student_id);
GO

-- ========== ABSENTEE RECORDS TABLE ==========
CREATE TABLE absentee_records (
    id INT PRIMARY KEY IDENTITY(1,1),
    student_id INT NOT NULL,
    attendance_detail_id INT NOT NULL,
    dept VARCHAR(50),
    date DATE,
    phone VARCHAR(20),
    parent_phone VARCHAR(20),
    created_at DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (attendance_detail_id) REFERENCES attendance_details(id) ON DELETE CASCADE
);

CREATE INDEX idx_student ON absentee_records(student_id);
CREATE INDEX idx_date ON absentee_records(date);
CREATE INDEX idx_dept ON absentee_records(dept);
GO

-- ========== ATTENDANCE PDFS TABLE ==========
CREATE TABLE attendance_pdfs (
    id INT PRIMARY KEY IDENTITY(1,1),
    attendance_record_id INT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500),
    file_size INT,
    created_at DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (attendance_record_id) REFERENCES attendance_records(id) ON DELETE CASCADE
);

CREATE INDEX idx_date ON attendance_pdfs(CAST(created_at AS DATE));
GO

-- ========== ANALYTICS SNAPSHOTS TABLE ==========
CREATE TABLE analytics_snapshots (
    id INT PRIMARY KEY IDENTITY(1,1),
    snapshot_type VARCHAR(20) 
        CHECK (snapshot_type IN ('daily', 'monthly', 'yearly')),
    snapshot_date DATE,
    dept VARCHAR(50),
    year INT,
    total_classes INT,
    total_students_marked INT,
    total_present INT,
    total_absent INT,
    total_late INT,
    avg_attendance_percent DECIMAL(5,2),
    created_at DATETIME DEFAULT GETDATE()
);

CREATE INDEX idx_date ON analytics_snapshots(snapshot_date);
CREATE INDEX idx_dept ON analytics_snapshots(dept);
GO

-- ========== FACULTY PERFORMANCE TABLE ==========
CREATE TABLE faculty_performance (
    id INT PRIMARY KEY IDENTITY(1,1),
    faculty_id INT NOT NULL,
    month DATE,
    on_time_submissions INT DEFAULT 0,
    late_submissions INT DEFAULT 0,
    total_submissions INT DEFAULT 0,
    avg_attendance_percent DECIMAL(5,2),
    created_at DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (faculty_id) REFERENCES users(id)
);

CREATE INDEX idx_faculty_month ON faculty_performance(faculty_id, month);
GO

-- ========== AUDIT LOGS TABLE ==========
CREATE TABLE audit_logs (
    id INT PRIMARY KEY IDENTITY(1,1),
    user_id INT,
    action VARCHAR(255),
    entity_type VARCHAR(50),
    entity_id INT,
    old_value NVARCHAR(MAX),
    new_value NVARCHAR(MAX),
    ip_address VARCHAR(50),
    timestamp DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX idx_timestamp ON audit_logs(timestamp);
CREATE INDEX idx_user ON audit_logs(user_id);
GO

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

GO

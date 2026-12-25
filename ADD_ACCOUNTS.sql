-- Run this once if you ALREADY have the student_societies database.
-- It only adds the students table (accounts for sign up and login).
-- Your existing memberships and bookings are not changed or deleted.
--
-- New database? Run WEBSITE_DB.sql instead, it already includes this table.

USE student_societies;

CREATE TABLE IF NOT EXISTS students (
  student_id     CHAR(9)      PRIMARY KEY,
  full_name      VARCHAR(100) NOT NULL,
  email          VARCHAR(100) NOT NULL UNIQUE,
  course         VARCHAR(100) NOT NULL,
  year_of_study  VARCHAR(2)   NOT NULL,
  phone          VARCHAR(20)  NOT NULL,
  password_hash  VARCHAR(200) NOT NULL,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

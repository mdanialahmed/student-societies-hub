-- Run this ONCE if you already have the students table.
-- It adds the username and profile photo to the students table.
-- Your existing accounts, memberships and bookings are not changed or deleted.
-- Older accounts get their default username the next time they are used.
--
-- "Duplicate column name" means it was already run: nothing else to do.
-- New database? Run WEBSITE_DB.sql instead, it already includes these columns.

USE student_societies;

ALTER TABLE students
  ADD COLUMN username VARCHAR(30) UNIQUE,
  ADD COLUMN photo MEDIUMBLOB;

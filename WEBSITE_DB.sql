
CREATE DATABASE IF NOT EXISTS student_societies;
USE student_societies;

DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS memberships;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS societies;
DROP TABLE IF EXISTS students;


-- Accounts: students  (saved by the Sign up page)
--   password_hash = the scrambled password, never the real one
--   username = every student has a different one, they can change it
--   photo = the profile photo (a small JPEG), NULL when there is none

CREATE TABLE students (
  student_id     CHAR(9)      PRIMARY KEY,
  full_name      VARCHAR(100) NOT NULL,
  email          VARCHAR(100) NOT NULL UNIQUE,
  course         VARCHAR(100) NOT NULL,
  year_of_study  VARCHAR(2)   NOT NULL,
  phone          VARCHAR(20)  NOT NULL,
  password_hash  VARCHAR(200) NOT NULL,
  username       VARCHAR(30)  UNIQUE,
  photo          MEDIUMBLOB,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- Table 1: societies  (shown on the Home and Societies pages)
--   category = academic, arts, cultural or sport (the filter on the page)
--   activities = a short list separated by commas
--   image = file name inside public/images

CREATE TABLE societies (
  society_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(20)  NOT NULL,
  description TEXT NOT NULL,
  activities VARCHAR(200),
  meeting_time VARCHAR(100),
  venue VARCHAR(100),
  image VARCHAR(100)
);


-- Table 2: events  (shown on the Event Booking page)
--   capacity = how many places the event has in total

CREATE TABLE events (
  event_id INT AUTO_INCREMENT PRIMARY KEY,
  society_id INT NOT NULL,
  title VARCHAR(120) NOT NULL,
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  venue VARCHAR(100) NOT NULL,
  capacity INT NOT NULL,
  FOREIGN KEY (society_id) REFERENCES societies(society_id)
);


-- Table 3: memberships  (saved by the Membership form)
--   year_of_study is text because one choice is "PG" (postgraduate)
--   UNIQUE: the same student cannot join the same society twice

CREATE TABLE memberships (
  membership_id  INT AUTO_INCREMENT PRIMARY KEY,
  full_name      VARCHAR(100) NOT NULL,
  student_id     CHAR(9)      NOT NULL,
  course         VARCHAR(100) NOT NULL,
  year_of_study  VARCHAR(2)   NOT NULL,
  phone          VARCHAR(20)  NOT NULL,
  email          VARCHAR(100) NOT NULL,
  society_id     INT          NOT NULL,
  joined_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (society_id) REFERENCES societies(society_id),
  FOREIGN KEY (student_id) REFERENCES students(student_id),
  UNIQUE (student_id, society_id)
);


-- Table 4: bookings  (saved by the Event Booking form)
--   UNIQUE: the same student cannot book the same event twice

CREATE TABLE bookings (
  booking_id   INT AUTO_INCREMENT PRIMARY KEY,
  student_id   CHAR(9)      NOT NULL,
  full_name    VARCHAR(100) NOT NULL,
  email        VARCHAR(100) NOT NULL,
  event_id     INT          NOT NULL,
  event_date   DATE         NOT NULL,
  event_time   TIME         NOT NULL,
  booked_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(event_id),
  FOREIGN KEY (student_id) REFERENCES students(student_id),
  UNIQUE (student_id, event_id)
);


-- =====================================================================
-- SAMPLE DATA
-- =====================================================================

INSERT INTO societies (name, category, description, activities, meeting_time, venue, image) VALUES
('Computing & Tech Society', 'academic',
 'Hackathons, coding workshops and industry talks for anyone curious about technology - no experience needed.',
 'Hackathons,Workshops,Tech talks', 'Wednesdays, 6pm', 'Queen Mother Building', 'society-computing.jpg'),
('Drama Society', 'arts',
 'Act, direct, design sets or run backstage. We stage two full productions and a comedy night every semester.',
 'Productions,Improv,Backstage', 'Tuesdays, 7pm', 'Bonar Hall', 'society-drama.jpg'),
('Photography Society', 'arts',
 'Photo walks around the Dundee waterfront, darkroom sessions and an end-of-year exhibition of members'' work.',
 'Photo walks,Editing,Exhibitions', 'Thursdays, 5pm', 'DJCAD', 'society-photography.jpg'),
('Debating Society', 'academic',
 'Sharpen your public speaking with weekly debates and compete in national university tournaments.',
 'Weekly debates,Competitions,Public speaking', 'Mondays, 6:30pm', 'Dalhousie Building', 'society-debating.jpg'),
('International Students Society', 'cultural',
 'A home from home: cultural nights, city trips and language exchange for students from every corner of the world.',
 'Culture nights,Trips,Language exchange', 'Fridays, 6pm', 'Students'' Association', 'society-international.jpg'),
('Music Society', 'arts',
 'Jam sessions, open-mic nights and an orchestra and choir that perform across the city.',
 'Open mic,Choir,Orchestra', 'Thursdays, 7pm', 'Chaplaincy Centre', 'society-music.jpg');

-- society_id 1 = Computing, 2 = Drama, 3 = Photography,
--            4 = Debating, 5 = International, 6 = Music
INSERT INTO events (society_id, title, event_date, start_time, end_time, venue, capacity) VALUES
(1, 'Winter Hackathon',             '2026-12-12', '10:00:00', '18:00:00', 'Queen Mother Building',  18),
(6, 'Christmas Open Mic Night',     '2026-12-14', '19:00:00', '22:00:00', 'Students'' Association', 42),
(3, 'Waterfront Photo Walk',        '2026-12-17', '13:00:00', '15:30:00', 'V&A Dundee',              6),
(5, 'Global Food Festival',         '2027-01-20', '17:00:00', '21:00:00', 'Main Library foyer',     75),
(4, 'Beginners'' Debate Workshop',  '2027-01-23', '18:30:00', '20:00:00', 'Dalhousie Building',     25);




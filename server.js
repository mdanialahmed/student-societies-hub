// Server for the Student Societies Hub website

// Load packages
const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();


// Read the secret settings (MySQL password, AI key) from the .env file
try {
  const settings = fs.readFileSync(path.join(__dirname, '.env'), 'utf8')
                     .replace(/^﻿/, '')       // Notepad sometimes adds an invisible mark at the start
                     .split(/\r?\n/);              // one setting per line
  for (const line of settings) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);   // NAME=value
    if (match && process.env[match[1]] === undefined) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, '');           // remove quotes, if any
    }
  }
} catch (err) {
  // there is no .env file
}

// On this computer the port is 3000, a hosting service chooses its own
const PORT = process.env.PORT || 3000;

// The hosting service has the setting NODE_ENV=production
const ONLINE = process.env.NODE_ENV === 'production';

// The chatbot's answers come from chatbot.js
const { answerChat, describeMode } = require('./chatbot');

// Passwords and login sessions come from accounts.js
const { checkLevel, checkCourse } = require('./public/js/courses'); // the list of courses
const { hashPassword, passwordMatches, startSession, loggedInId, endSession } = require('./accounts');


// Where is MySQL?
// Online: the hosting service gives one address, mysql://user:password@host:port/name
// On this computer: localhost, with DB_PASSWORD from the .env file
function databaseLogin() {
  if (process.env.MYSQL_URL) {
    const address = new URL(process.env.MYSQL_URL);
    return {
      host: address.hostname,
      port: Number(address.port) || 3306,
      user: decodeURIComponent(address.username),
      password: decodeURIComponent(address.password)
    };
  }
  return { host: 'localhost', user: 'root', password: process.env.DB_PASSWORD || '' };
}

// Connect to MySQL
const db = mysql.createPool({
  ...databaseLogin(),
  database: 'student_societies',
  allowPublicKeyRetrieval: true, // MySQL 8+ login without TLS, only safe on this computer or the host's private network
  dateStrings: true // keep dates as plain text
});


if (ONLINE) {
  // Visitors arrive through the host's own server, which passes on their address and https
  app.set('trust proxy', 1);

  // Student project: ask search engines not to list it
  app.use((req, res, next) => {
    res.set('X-Robots-Tag', 'noindex');
    next();
  });
}

// Read JSON requests and serve the public folder
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));


// Server side validation (same checks as common.js)

// Convert a value to trimmed text
function clean(value) {
  return String(value || '').trim();
}

// Full name, 3 to 100 characters
function checkFullName(value) {
  if (!/^[A-Za-z][A-Za-z .'-]{2,99}$/.test(clean(value))) {
    return 'Enter your full name using letters only.';
  }
  return '';
}

// Student ID must be 9 digits
function checkStudentId(value) {
  if (!/^[0-9]{9}$/.test(clean(value))) {
    return 'Student ID must be exactly 9 digits.';
  }
  return '';
}

// UK mobile number, spaces are ignored
function checkPhone(value) {
  const phone = clean(value).replace(/\s/g, '');
  if (!/^(07[0-9]{9}|\+447[0-9]{9})$/.test(phone)) {
    return 'Enter a UK mobile number, e.g. 07123 456789.';
  }
  return '';
}

// Required field, max 100 characters
function checkNotEmpty(value, message) {
  if (clean(value) === '' || clean(value).length > 100) {
    return message;
  }
  return '';
}

// Must be a number (society or event id)
function checkChoice(value, message) {
  if (!/^[0-9]+$/.test(clean(value))) {
    return message;
  }
  return '';
}

// Year must be one of the options
function checkYear(value) {
  const allowed = ['1', '2', '3', '4', '5', 'PG'];
  if (!allowed.includes(clean(value))) {
    return 'Select your year of study.';
  }
  return '';
}

// Keep only the fields with errors
function removeEmpty(messages) {
  const problems = {};
  for (const name in messages) {
    if (messages[name] !== '') {
      problems[name] = messages[name];
    }
  }
  return problems;
}

// University email: the student ID followed by @dundee.ac.uk
function checkStudentEmail(email, studentId) {
  const parts = clean(email).toLowerCase().split('@');
  if (parts.length !== 2 || parts[1] !== 'dundee.ac.uk') {
    return 'Use your university email address, ending in @dundee.ac.uk.';
  }
  if (parts[0] !== clean(studentId)) {
    return 'The part before @ must be the same as your student ID.';
  }
  return '';
}

// Find running characters like "abc", "123" or "321", returns '' if there are none
function findRunningCharacters(text) {
  const lower = text.toLowerCase();
  for (let i = 0; i + 2 < lower.length; i++) {
    const three = lower.slice(i, i + 3);
    if (!/^([a-z]{3}|[0-9]{3})$/.test(three)) {
      continue;
    }
    const step = three.charCodeAt(1) - three.charCodeAt(0);
    if ((step === 1 || step === -1) && three.charCodeAt(2) - three.charCodeAt(1) === step) {
      return text.slice(i, i + 3);
    }
  }
  return '';
}

// Password rules for new accounts
function checkPassword(value) {
  if (typeof value !== 'string' || value.length < 8 || value.length > 100) {
    return 'Use at least 8 characters.';
  }
  const missing = [];
  if (!/[A-Z]/.test(value)) {
    missing.push('1 capital letter');
  }
  if (!/[0-9]/.test(value)) {
    missing.push('1 number');
  }
  if (!/[^A-Za-z0-9\s]/.test(value)) {
    missing.push('1 special character, e.g. ! ? # @');
  }
  if (missing.length > 0) {
    return 'Add at least ' + missing.join(' and ') + '.';
  }
  const running = findRunningCharacters(value);
  if (running !== '') {
    return 'Do not use running characters like "' + running + '".';
  }
  return '';
}

// Validate the sign up form
function checkSignup(data) {
  const messages = {
    full_name: checkFullName(data.full_name),
    student_id: checkStudentId(data.student_id),
    level: checkLevel(clean(data.level)),
    course: checkCourse(clean(data.course), clean(data.level)),
    year_of_study: checkYear(data.year_of_study),
    phone: checkPhone(data.phone),
    email: checkStudentEmail(data.email, data.student_id),
    password: checkPassword(data.password),
    consent: ''
  };
  // Postgraduates use PG as their year, undergraduates use 1 to 5
  if ((clean(data.level) === 'Postgraduate') !== (clean(data.year_of_study) === 'PG')) {
    messages.year_of_study = 'Select your year of study.';
  }
  if (data.consent !== true) {
    messages.consent = 'You must agree to continue.';
  }
  return removeEmpty(messages);
}

// Validate the membership form (the other details come from the account)
function checkMembership(data) {
  const messages = {
    society: checkChoice(data.society, 'Choose a society.'),
    consent: ''
  };
  if (data.consent !== true) {
    messages.consent = 'You must agree to continue.';
  }
  return removeEmpty(messages);
}

// Validate the booking form (the other details come from the account)
function checkBooking(data) {
  return removeEmpty({ event: checkChoice(data.event, 'Choose an event.') });
}


// Accounts

// Get the logged in student from MySQL, or null
async function findStudent(req) {
  const studentId = loggedInId(req);
  if (studentId === '') {
    return null;
  }
  // The photo itself is large, so only check if there is one
  const [rows] = await db.query(
    `SELECT student_id, full_name, email, course, year_of_study, phone, username,
            photo IS NOT NULL AS has_photo
     FROM students WHERE student_id = ?`,
    [studentId]
  );
  const student = rows[0] || null;

  // Accounts made before usernames existed get their default one now
  if (student && !student.username) {
    student.username = await saveNewUsername(student.full_name, (username) =>
      db.query('UPDATE students SET username = ? WHERE student_id = ?', [username, student.student_id]));
  }
  return student;
}

// Default username: first name and a random number, e.g. jamie_48213
function makeUsername(fullName) {
  const firstName = fullName.split(' ')[0].toLowerCase().replace(/[^a-z]/g, '').slice(0, 20);
  return (firstName || 'student') + '_' + crypto.randomInt(10000, 100000);
}

// Is this the MySQL error for a username that somebody else has?
function isUsernameTaken(err) {
  return err.code === 'ER_DUP_ENTRY' && /username/.test(err.message);
}

// Save a default username, try another number if it is already taken
async function saveNewUsername(fullName, save) {
  for (let attempt = 1; ; attempt++) {
    const username = makeUsername(fullName);
    try {
      await save(username);
      return username;
    } catch (err) {
      if (!isUsernameTaken(err) || attempt === 10) {
        throw err;
      }
    }
  }
}

// Answer for unexpected errors
function sendServerError(res, err) {
  console.log(err);
  if (err.code === 'ER_NO_SUCH_TABLE') {
    return res.status(500).json({ message: 'A database table is missing. Run ADD_ACCOUNTS.sql and then ADD_PROFILES.sql in MySQL Workbench, then try again.' });
  }
  if (err.code === 'ER_BAD_FIELD_ERROR') {
    return res.status(500).json({ message: 'The students table is not up to date. Run ADD_PROFILES.sql in MySQL Workbench, then try again.' });
  }
  res.status(500).json({ message: 'Something went wrong on the server. Please try again.' });
}

// Block password guessing: 10 wrong logins in 10 minutes per visitor
const wrongLogins = {};

function recentWrongLogins(ip) {
  const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
  wrongLogins[ip] = (wrongLogins[ip] || []).filter((time) => time > tenMinutesAgo);
  return wrongLogins[ip];
}

// POST /api/signup creates an account and logs the student in
app.post('/api/signup', async (req, res) => {
  const data = req.body || {};

  // Check the data
  const errors = checkSignup(data);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors: errors });
  }

  try {
    const passwordHash = await hashPassword(data.password);
    await saveNewUsername(clean(data.full_name), (username) => db.query(
      `INSERT INTO students
         (student_id, full_name, email, course, year_of_study, phone, password_hash, username)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        clean(data.student_id),
        clean(data.full_name),
        clean(data.email).toLowerCase(),
        clean(data.course),
        clean(data.year_of_study),
        clean(data.phone),
        passwordHash,
        username
      ]
    ));
    startSession(req, res, clean(data.student_id));
    res.status(201).json({ message: 'Account created' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'There is already an account with this student ID or email. Please log in instead.' });
    }
    sendServerError(res, err);
  }
});

// POST /api/login checks the password and logs the student in
app.post('/api/login', async (req, res) => {
  const data = req.body || {};

  if (recentWrongLogins(req.ip).length >= 10) {
    return res.status(429).json({ message: 'Too many wrong attempts. Please wait 10 minutes and try again.' });
  }

  try {
    const [rows] = await db.query('SELECT student_id, username, password_hash FROM students WHERE student_id = ?', [clean(data.student_id)]);
    const correct = rows.length > 0 && typeof data.password === 'string' && data.password.length <= 100 &&
                    await passwordMatches(data.password, rows[0].password_hash);
    if (!correct) {
      recentWrongLogins(req.ip).push(Date.now());
      return res.status(401).json({ message: 'The student ID or password is not correct.' });
    }
    startSession(req, res, rows[0].student_id);
    res.json({ message: 'Logged in' });
  } catch (err) {
    sendServerError(res, err);
  }
});

// POST /api/logout
app.post('/api/logout', (req, res) => {
  endSession(req, res);
  res.json({ message: 'Logged out' });
});

// GET /api/me returns the logged in student (never the password hash)
app.get('/api/me', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const student = await findStudent(req);
    if (!student) {
      return res.json({ student: null });
    }
    // The societies this student has joined
    const [joined] = await db.query('SELECT society_id FROM memberships WHERE student_id = ?', [student.student_id]);
    res.json({
      student: {
        student_id: student.student_id,
        full_name: student.full_name,
        email: student.email,
        course: student.course,
        year_of_study: student.year_of_study,
        phone: student.phone,
        societies: joined.map((row) => row.society_id),
        username: student.username,
        photo: student.has_photo ? '/api/photo' : ''
      }
    });
  } catch (err) {
    sendServerError(res, err);
  }
});


// Profile

// Username: letters, numbers and underscores only
function checkUsername(value) {
  if (!/^[A-Za-z0-9_]{3,30}$/.test(clean(value))) {
    return 'Use 3 to 30 letters, numbers or underscores only.';
  }
  return '';
}

// Runs before the profile routes: only logged in students can continue
async function needLogin(req, res, next) {
  res.set('Cache-Control', 'no-store');
  try {
    req.student = await findStudent(req);
  } catch (err) {
    return sendServerError(res, err);
  }
  if (!req.student) {
    return res.status(401).json({ message: 'Please log in first.' });
  }
  next();
}

// POST /api/username changes the username
app.post('/api/username', needLogin, async (req, res) => {
  const username = clean((req.body || {}).username);
  const problem = checkUsername(username);
  if (problem !== '') {
    return res.status(400).json({ errors: { username: problem } });
  }

  try {
    // The username column is UNIQUE, so MySQL refuses a name that is taken
    await db.query('UPDATE students SET username = ? WHERE student_id = ?', [username, req.student.student_id]);
    res.json({ message: 'Username saved', username: username });
  } catch (err) {
    if (isUsernameTaken(err)) {
      return res.status(409).json({ errors: { username: 'That username is already taken. Please choose another one.' } });
    }
    sendServerError(res, err);
  }
});

// GET /api/photo sends the student's own profile photo
app.get('/api/photo', needLogin, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT photo FROM students WHERE student_id = ?', [req.student.student_id]);
    if (rows.length === 0 || !rows[0].photo) {
      return res.status(404).json({ message: 'There is no profile photo.' });
    }
    res.set('X-Content-Type-Options', 'nosniff');
    res.type('image/jpeg').send(rows[0].photo);
  } catch (err) {
    sendServerError(res, err);
  }
});

// POST /api/photo adds or changes the photo (the page sends a small JPEG)
app.post('/api/photo', needLogin, express.raw({ type: 'image/jpeg', limit: '1mb' }), async (req, res) => {
  // Every JPEG file starts with the bytes FF D8 FF
  const photo = req.body;
  if (!Buffer.isBuffer(photo) || photo.length < 4 || photo.subarray(0, 3).toString('hex') !== 'ffd8ff') {
    return res.status(400).json({ message: 'Please choose a photo.' });
  }

  try {
    await db.query('UPDATE students SET photo = ? WHERE student_id = ?', [photo, req.student.student_id]);
    res.json({ message: 'Photo saved' });
  } catch (err) {
    sendServerError(res, err);
  }
});

// DELETE /api/photo removes the photo
app.delete('/api/photo', needLogin, async (req, res) => {
  try {
    await db.query('UPDATE students SET photo = NULL WHERE student_id = ?', [req.student.student_id]);
    res.json({ message: 'Photo removed' });
  } catch (err) {
    sendServerError(res, err);
  }
});

// GET /api/my-societies lists the societies the student has joined
app.get('/api/my-societies', needLogin, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT s.society_id, s.name, s.category, s.meeting_time, s.venue, s.image,
              DATE(m.joined_at) AS joined_on
       FROM memberships m
       JOIN societies s ON s.society_id = m.society_id
       WHERE m.student_id = ?
       ORDER BY s.name`,
      [req.student.student_id]
    );
    res.json(rows);
  } catch (err) {
    sendServerError(res, err);
  }
});

// GET /api/my-bookings lists the events the student has booked
app.get('/api/my-bookings', needLogin, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT e.event_id, e.title, e.event_date, e.start_time, e.end_time, e.venue,
              s.name AS society_name
       FROM bookings b
       JOIN events e ON e.event_id = b.event_id
       JOIN societies s ON s.society_id = e.society_id
       WHERE b.student_id = ?
       ORDER BY e.event_date, e.start_time`,
      [req.student.student_id]
    );
    res.json(rows);
  } catch (err) {
    sendServerError(res, err);
  }
});


// GET /api/societies with optional search and category filters
app.get('/api/societies', async (req, res) => {
  const search = clean(req.query.search);
  const category = clean(req.query.category);

  // Base query, filters are added below
  let sql = `SELECT s.*, COUNT(m.membership_id) AS member_count
             FROM societies s
             LEFT JOIN memberships m ON m.society_id = s.society_id
             WHERE 1 = 1`;
  const values = [];

  if (search !== '') {
    sql += ' AND (s.name LIKE ? OR s.description LIKE ? OR s.activities LIKE ?)';
    const like = '%' + search + '%';
    values.push(like, like, like);
  }
  if (category !== '') {
    sql += ' AND s.category = ?';
    values.push(category);
  }

  // Most members first, then by name
  sql += ' GROUP BY s.society_id ORDER BY member_count DESC, s.name';

  try {
    // ? placeholders protect against SQL injection
    const [rows] = await db.query(sql, values);
    res.json(rows);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'The societies could not be read from the database.' });
  }
});


// GET /api/events with the places left for each event
app.get('/api/events', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT e.event_id, e.society_id, e.title, e.event_date, e.start_time, e.end_time,
              e.venue, e.capacity, s.name AS society_name,
              e.capacity - COUNT(b.booking_id) AS places_left
       FROM events e
       JOIN societies s ON s.society_id = e.society_id
       LEFT JOIN bookings b ON b.event_id = e.event_id
       GROUP BY e.event_id, s.name
       ORDER BY e.event_date, e.start_time`
    );
    res.json(rows);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'The events could not be read from the database.' });
  }
});


// POST /api/membership adds the logged in student to a society
app.post('/api/membership', async (req, res) => {
  const data = req.body || {};

  try {
    const student = await findStudent(req);
    if (!student) {
      return res.status(401).json({ message: 'Please log in or sign up before joining a society.' });
    }

    // Check the data
    const errors = checkMembership(data);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ errors: errors });
    }

    // Save it in MySQL with the details from the account
    await db.query(
      `INSERT INTO memberships
         (full_name, student_id, course, year_of_study, phone, email, society_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        student.full_name,
        student.student_id,
        student.course,
        student.year_of_study,
        student.phone,
        student.email,
        Number(data.society)
      ]
    );
    res.status(201).json({ message: 'Membership Subscription Successful' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'You are already a member of that society.' });
    }
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ errors: { society: 'That society does not exist.' } });
    }
    sendServerError(res, err);
  }
});


// POST /api/bookings books a place for the logged in student, only for events of societies they have joined
app.post('/api/bookings', async (req, res) => {
  const data = req.body || {};

  try {
    const student = await findStudent(req);
    if (!student) {
      return res.status(401).json({ message: 'Please log in or sign up before booking an event.' });
    }

    // Check the data
    const errors = checkBooking(data);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ errors: errors });
    }

    // Get the event and check there are places left
    const [rows] = await db.query(
      `SELECT e.society_id, e.event_date, e.start_time, s.name AS society_name,
              e.capacity - COUNT(b.booking_id) AS places_left
       FROM events e
       JOIN societies s ON s.society_id = e.society_id
       LEFT JOIN bookings b ON b.event_id = e.event_id
       WHERE e.event_id = ?
       GROUP BY e.event_id, s.name`,
      [Number(data.event)]
    );
    if (rows.length === 0) {
      return res.status(400).json({ errors: { event: 'That event does not exist.' } });
    }

    // Only members of the society that runs the event can book
    const [members] = await db.query(
      'SELECT membership_id FROM memberships WHERE student_id = ? AND society_id = ?',
      [student.student_id, rows[0].society_id]
    );
    if (members.length === 0) {
      return res.status(403).json({ message: 'You are not a member of the ' + rows[0].society_name + '. Please join it first to book this event.' });
    }
    if (rows[0].places_left <= 0) {
      return res.status(400).json({ message: 'Sorry, this event is fully booked.' });
    }

    // Save the booking with the details from the account
    await db.query(
      `INSERT INTO bookings
         (student_id, full_name, email, event_id, event_date, event_time)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        student.student_id,
        student.full_name,
        student.email,
        Number(data.event),
        rows[0].event_date,
        rows[0].start_time
      ]
    );
    res.status(201).json({ message: 'Booking Successful' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'You have already booked a place at this event.' });
    }
    sendServerError(res, err);
  }
});


// Limit each visitor to 20 chat messages a minute
const chatTimes = {};   // { '::1': [times of the recent messages] }

function tooManyMessages(ip) {
  const now = Date.now();
  const recent = [];
  for (const time of chatTimes[ip] || []) {
    if (now - time < 60 * 1000) {        // keep only the last 60 seconds
      recent.push(time);
    }
  }
  recent.push(now);
  chatTimes[ip] = recent;
  return recent.length > 20;
}

// POST /api/chat answers a chatbot question
app.post('/api/chat', async (req, res) => {
  const data = req.body || {};
  const message = clean(data.message);

  // Step 1: check the question
  if (message === '' || message.length > 500) {
    return res.status(400).json({ message: 'Please type a question of up to 500 characters.' });
  }
  if (tooManyMessages(req.ip)) {
    return res.status(429).json({ message: 'You are sending messages very quickly. Please wait a minute and try again.' });
  }

  // Step 2: let the chatbot answer (it reads the live data from MySQL)
  try {
    const answer = await answerChat(db, message, data.history);
    res.json(answer);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'The chatbot could not read the societies and events from the database.' });
  }
});


// Start the server
app.listen(PORT, async (error) => {
  if (error) {
    console.log('Could not start the server: ' + error.message);
    console.log('Is it already running? Stop the old one with Ctrl + C.');
    return;
  }
  console.log('Server running at http://localhost:' + PORT);
  console.log('Chatbot: ' + describeMode());

  // Test the database connection
  try {
    await db.query('SELECT 1');
    console.log('Connected to MySQL database "student_societies"');
  } catch (err) {
    console.log('Could not connect to MySQL: ' + err.message);
    console.log(ONLINE
      ? 'Check the MYSQL_URL setting, and that WEBSITE_DB.sql has been run on the online database.'
      : 'Check that MySQL is running, that WEBSITE_DB.sql has been run, and that DB_PASSWORD in .env is correct.');
    return;
  }

  // Test that the accounts table exists and is up to date
  try {
    await db.query('SELECT student_id, username, photo FROM students LIMIT 1');
  } catch (err) {
    if (err.code === 'ER_BAD_FIELD_ERROR') {
      console.log('The students table is not up to date: run ADD_PROFILES.sql in MySQL Workbench so people can log in.');
    } else {
      console.log('The students table is missing: run ADD_ACCOUNTS.sql and then ADD_PROFILES.sql in MySQL Workbench so people can sign up.');
    }
  }
});

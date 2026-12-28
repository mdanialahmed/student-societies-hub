// Passwords and login sessions (used by server.js)

const crypto = require('crypto'); // built in to Node.js

const SESSION_HOURS = 8;

// Logged in students: { token: { studentId, expires } }
// Kept in memory, so everyone is logged out when the server restarts
const sessions = new Map();


// Passwords are never saved as plain text, only as a salted hash

function scrypt(password, salt) {
  return new Promise(function (resolve, reject) {
    crypto.scrypt(password, salt, 64, function (err, key) {
      if (err) {
        reject(err);
      } else {
        resolve(key);
      }
    });
  });
}

// Returns "salt:hash", which is saved in the students table
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const key = await scrypt(password, salt);
  return salt + ':' + key.toString('hex');
}

// Compare a typed password with the saved "salt:hash"
async function passwordMatches(password, saved) {
  const [salt, hash] = saved.split(':');
  const key = await scrypt(password, salt);
  return crypto.timingSafeEqual(key, Buffer.from(hash, 'hex'));
}


// Read the session token from the browser's cookie
function readToken(req) {
  const match = String(req.headers.cookie || '').match(/(?:^|;\s*)session=([a-f0-9]{64})(?:;|$)/);
  return match ? match[1] : '';
}

// Log a student in: remember them and give the browser a cookie
function startSession(req, res, studentId) {
  const now = Date.now();
  for (const [token, session] of sessions) {
    if (session.expires < now) {
      sessions.delete(token); // tidy up old sessions
    }
  }

  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { studentId: studentId, expires: now + SESSION_HOURS * 60 * 60 * 1000 });

  // httpOnly: page scripts cannot read the cookie
  // sameSite: other websites cannot use it to send forms
  // secure: online the cookie is only sent over https
  res.cookie('session', token, { httpOnly: true, sameSite: 'lax', secure: req.secure, maxAge: SESSION_HOURS * 60 * 60 * 1000 });
}

// The student ID of the logged in student, or '' if nobody is logged in
function loggedInId(req) {
  const session = sessions.get(readToken(req));
  if (!session || session.expires < Date.now()) {
    return '';
  }
  return session.studentId;
}

// Log out
function endSession(req, res) {
  sessions.delete(readToken(req));
  res.clearCookie('session', { httpOnly: true, sameSite: 'lax', secure: req.secure });
}

module.exports = { hashPassword, passwordMatches, startSession, loggedInId, endSession };

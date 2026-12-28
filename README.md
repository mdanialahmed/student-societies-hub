# Student Societies Hub - how to run it and how it works

Built the same way as the teacher's simple-library example:
`server.js` (Node.js + Express + MySQL2) and a `public` folder with the web pages.

```
student-societies-hub/
  WEBSITE_DB.sql      <- the MySQL database (run once)
  server.js         <- the back end: web server + API routes
  accounts.js       <- passwords and login sessions (used by server.js)
  ADD_ACCOUNTS.sql  <- adds the students table to a database you already have
  ADD_PROFILES.sql  <- adds the username and photo to a students table you already have
  chatbot.js        <- the chatbot's "brain" (used by server.js)
  .env.example      <- template for the MySQL password and AI key (copy it to .env)
  public/           <- everything the browser receives
    index.html, societies.html, membership.html, events.html   (HTML)
    start-society, committee-resources, contact,
    login, signup, profile, my-societies, my-bookings (.html)  (accounts)
    accessibility, privacy, cookies (.html)                    (information pages)
    css/style.css                                              (CSS)
    images/                                                    (pictures)
    js/
      common.js       helpers used by every page
      home.js         Home page
      societies.js    Societies page
      membership.js   Membership page
      events.js       Event Booking page
      profile.js, my-societies.js, my-bookings.js   the pages in the profile menu
      courses.js      course names for the Sign up menu (from dundee.ac.uk)
      chatbot.js      the chat box shown on every page
```

## Run it (first time)

1. **Open the terminal**: VS Code > Terminal > New Terminal.
   Check you are in the folder that contains `server.js`:  `dir`
   should show `WEBSITE_DB.sql`, `server.js`, `public`.
2. **Initialize npm** (creates package.json; skip if it already exists):
   `npm.cmd init -y`
3. **Install the packages**:
   `npm.cmd install express mysql2`
4. **Create the database (once)**: open `WEBSITE_DB.sql` in MySQL Workbench
   (File > Open SQL Script) and click the lightning button.
5. **Add your MySQL password**: copy `.env.example`, rename the copy to `.env`, and put your
   password after `DB_PASSWORD=`. Never upload `.env`.
6. **Start the server**: `node server.js`
   Expected: `Server running at http://localhost:3000` and
   `Connected to MySQL database "student_societies"`. Leave the terminal running.
7. **Open the application**: http://localhost:3000
   (do NOT double-click the HTML files - the pages need the server).

## Run it (next time)

Make sure MySQL is running, open the project folder, then:
`node server.js` and open http://localhost:3000. Stop the server with `Ctrl + C`.
No need to reinstall packages or recreate the database; your data stays.

## Put it online (Railway)

The same code runs on your computer and online. The host needs two settings:

| Setting | Value |
|---|---|
| `NODE_ENV` | `production` |
| `MYSQL_URL` | `${{MySQL.MYSQL_URL}}` (Railway fills in the address of its MySQL database) |

Optional: `GEMINI_API_KEY` for the chatbot's AI mode. Do not upload `.env`.

1. In Railway, make a project from the GitHub repository and add a MySQL database to it.
2. Add the settings above to the website service.
3. In the MySQL service, switch on public access, connect with MySQL Workbench, run `WEBSITE_DB.sql` once, then switch public access off.
4. In the website service, choose Generate Domain to get the web address.

The online database is separate from the one on your computer. Uploading new code never changes its data.

## What happens when you use the site

```
Browser (HTML + CSS + JavaScript)              Server (server.js)            MySQL
 societies.html loads societies.js
 loadSocieties()  --- GET /api/societies --->  runs a SELECT      ------->   societies, memberships
                  <-- JSON list of societies -- sends rows back   <-------
 draws one card for each society

 membership form  --- POST /api/membership -->  checks the data again
 (checked first in the browser)                 runs an INSERT     ------->  memberships
                  <-- "Membership Subscription Successful" ---
```

| Route | What it does | Table(s) |
|---|---|---|
| `GET /api/societies?search=&category=` | list societies, with member counts | societies, memberships |
| `GET /api/events` | list events, with places left | events, societies, bookings |
| `POST /api/signup` | create an account and log in | students |
| `POST /api/login`, `POST /api/logout` | log in and out | students |
| `GET /api/me` | the logged in student | students, memberships |
| `POST /api/username` | change the username | students |
| `GET`, `POST`, `DELETE /api/photo` | show, save or remove the profile photo | students |
| `GET /api/my-societies` | societies the student has joined | memberships, societies |
| `GET /api/my-bookings` | events the student has booked | bookings, events, societies |
| `POST /api/membership` | join a society (logged in students) | students, memberships |
| `POST /api/bookings` | save an event booking (logged in members of the society that runs the event) | students, memberships, events, bookings |
| `POST /api/chat` | answer a chatbot question | societies, memberships, events, bookings (read only) |

## The chatbot (Hub Assistant)

Every page has an **Ask the Hub** button in the bottom-right corner. It opens a chat
where visitors can ask things like "Which societies can I join?", "Are there places
left for the hackathon?" or "I like music - what fits me?". Answers include links that
open the right form with the society or event already chosen.

It works in two modes:

| Mode | When | How it answers |
|---|---|---|
| **AI mode** | an AI key is in the `.env` file | an AI model (Google Gemini or Anthropic Claude) writes the answer from the live database data |
| **Basic mode** | no key, or the AI service cannot be reached | built-in rules in `chatbot.js` look for key words and answer from the same live data |

So the chatbot always works, even without a key or internet during the presentation.
The terminal shows which mode is on when the server starts, e.g.
`Chatbot: AI mode, using Google Gemini (gemini-flash-latest)`.

### Switch on AI mode (about 2 minutes, free with Gemini)

1. Go to https://aistudio.google.com, sign in with a Google account and click
   **Get API key** > **Create API key**. Copy the key.
2. If you have not made it yet, copy `.env.example` and rename the copy to **`.env`** (exactly `.env`,
   in the same folder as `server.js`).
3. In `.env`, remove the `#` in front of `GEMINI_API_KEY=` and paste your key after the `=`:
   `GEMINI_API_KEY=AIza...your key...`
4. Restart the server (`Ctrl + C`, then `node server.js`). The terminal should say
   `Chatbot: AI mode, using Google Gemini`.

To use Claude instead, put `ANTHROPIC_API_KEY=...` in `.env` (a key from
https://platform.claude.com - paid). If both keys are there, Gemini is used.
No new npm packages are needed: Node.js 18 or newer has `fetch()` built in.

**Keep the key secret:** it is only read by the server and never sent to the browser.
Do not put it in `server.js` or the `public` folder, and do not upload `.env`
(`.gitignore` already leaves it out of Git).

### What happens when you ask a question

```
Browser (js/chatbot.js)                 Server (server.js + chatbot.js)          MySQL / AI
 types "any events this week?"
 --- POST /api/chat ---------------->   checks the message (1-500 characters,
     { message, history }                at most 20 messages a minute per visitor)
                                        reads societies + events  -------------> MySQL
                                        builds the instructions + data
                                        AI mode:    ---------------------------> Gemini / Claude
                                        basic mode: built-in rules
 <-- { reply, mode } ----------------
 shows the answer (safe formatting,
 links only to our own pages)
```

- **Live data:** the chatbot reads the database for every question, so member counts and
  places left are always up to date (book a place, then ask again - the number goes down).
- **Grounded answers:** the AI is told to answer *only* from the website information and
  database rows it is given, never to invent societies or events, and to send visitors to
  the forms instead of pretending to book for them.
- **Memory:** the browser keeps the conversation in `sessionStorage` (it stays when you
  change page) and sends the last 10 messages, so follow-up questions like
  "when do they meet?" work in AI mode.
- **Security:** the key stays on the server; the server re-checks the message length and
  limits how many messages one visitor can send; the answer is escaped with `escapeHtml()`
  before it is shown, and links are only allowed to the four pages of this site.
- **Accessibility:** the chat can be used with the keyboard only (Enter sends,
  Shift + Enter for a new line, Escape closes), new messages are read out by screen
  readers (`role="log"`), and on phones the chat fills the screen.

## The database (what server.js expects)

| Table | Columns |
|---|---|
| societies | society_id, name, category, description, activities, meeting_time, venue, image |
| events | event_id, society_id, title, event_date, start_time, end_time, venue, capacity |
| students | student_id, full_name, email, course, year_of_study, phone, password_hash, username, photo, created_at |
| memberships | membership_id, full_name, student_id, course, year_of_study, phone, email, society_id, joined_at |
| bookings | booking_id, student_id, full_name, email, event_id, event_date, event_time, booked_at |

If the final database uses other names, only the SQL text inside the four routes in
`server.js` has to change.

## How to explain it (presentation and report)

- **Client-server:** the browser asks (`fetch`), the server answers with JSON, JavaScript draws the page.
- **Dynamic content from MySQL:** societies, events, member counts and places left are never typed into the HTML; they are read from the database each time.
- **Forms stored in MySQL:** the form data goes to the server as JSON and an `INSERT` saves it.
- **Validation twice:** in the browser for instant feedback, and again on the server because a browser can be bypassed. The same check functions are in `common.js` and `server.js`.
- **Security:** the `?` marks in the SQL stop SQL injection; `escapeHtml()` stops XSS (code hidden in text).
- **Accounts:** students sign up once with their university email (student ID followed by `@dundee.ac.uk`) and a strong password: 8 or more characters, a capital letter, a number, a special character and no running characters like `abc` or `123`. The password is saved as a salted scrypt hash, never as plain text. After login the browser gets a random session token in an httpOnly cookie, and the server uses the account details for memberships and bookings.
- **Profile:** every account gets a different username automatically (first name and a random number). The `UNIQUE` rule on the column means MySQL itself refuses a name that is taken. The browser crops the photo to a small square JPEG before sending it, and only the student can load their own photo.
- **Usability:** errors are shown next to each field, the cursor jumps to the first problem, the date and time fill in automatically from the chosen event, the submit button is switched off while waiting, Escape closes the pop-up.
- **Why Express and mysql2:** Express handles the web routes; mysql2 connects Node.js to MySQL.

## Common problems

| Message in the terminal / page | Meaning |
|---|---|
| `Access denied for user 'root'` | wrong or missing `DB_PASSWORD` in `.env` |
| `Unknown database 'student_societies'` | `WEBSITE_DB.sql` has not been run yet |
| `The students table is missing` | run `ADD_ACCOUNTS.sql` in MySQL Workbench (it keeps your existing data) |
| `The students table is not up to date` | run `ADD_PROFILES.sql` in MySQL Workbench once (it keeps your existing data) |
| Everyone is logged out | normal after restarting the server: sessions are kept in memory |
| `connect ECONNREFUSED` | MySQL is not running |
| `EADDRINUSE` / "Is it already running?" | an old server is still open: press Ctrl + C in its terminal |
| Page says "Check that the server is running" | you opened the HTML file directly, or `node server.js` is not running |
| `Chatbot: basic mode` although you added a key | the file is not called exactly `.env` (check it is not `.env.txt`), it is not next to `server.js`, the `#` is still in front of the key, or the server was not restarted |
| `Chatbot: the AI could not answer (... API key not valid ...)` | the key was copied wrongly - copy it again |
| `Chatbot: the AI could not answer (... 429 ...)` | the free AI limit was reached for now; the chatbot answers in basic mode until it resets |
| `Chatbot: the AI could not answer (... model ... not found ...)` | the model name changed: set another one in `.env`, e.g. `GEMINI_MODEL=gemini-3.8-flash` |
| Chat says "I cannot reach the server right now" | `node server.js` is not running, or it is an old server without the chatbot: restart it |

The Home page video is not included in this repository. To show one, put your own clip in `public` and update the `<source>` line in `public/index.html`.

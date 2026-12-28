// Helper functions shared by the pages


// GET data from the server
async function getData(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('The server answered with status ' + response.status);
  }
  return await response.json();
}

// POST data to the server
async function sendData(url, data) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const answer = await response.json();
  return { ok: response.ok, answer: answer };
}


// Accounts: who is logged in?

// Page to open after logging in, only pages of this website are allowed
function nextPage() {
  const next = new URLSearchParams(window.location.search).get('next') || '';
  if (/^(index|societies|membership|events|profile|my-societies|my-bookings)\.html([?#][A-Za-z0-9=&#_-]*)?$/.test(next)) {
    return next;
  }
  return 'index.html';
}

// Link to login.html or signup.html that comes back to the given page
function accountLink(file, page) {
  return file + '?next=' + encodeURIComponent(page);
}

// Round profile photo, or a person icon when there is no photo
function avatarHtml(photo) {
  if (photo) {
    return '<span class="avatar"><img src="' + escapeHtml(photo) + '" alt=""></span>';
  }
  return '<span class="avatar"><svg viewBox="0 0 24 24" aria-hidden="true">' +
         '<circle cx="12" cy="9" r="4"></circle><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"></path></svg></span>';
}

// Profile icon in the header and its drop down menu
function showAccount(student) {
  const box = document.getElementById('account');
  let greeting = '';
  let menu = '';

  if (student) {
    greeting = '<span class="account__hi">Hi, ' + escapeHtml(student.full_name.split(' ')[0]) + '</span>';
    menu = `
      <p class="account__who"><strong>${escapeHtml(student.full_name)}</strong><span>@${escapeHtml(student.username)}</span></p>
      <ul>
        <li><a href="profile.html">Profile settings</a></li>
        <li><a href="my-societies.html">My societies</a></li>
        <li><a href="my-bookings.html">My bookings</a></li>
        <li class="account__line"><button type="button" id="logout-button">Log out</button></li>
      </ul>`;
  } else {
    menu = `
      <ul>
        <li><a href="login.html">Log in</a></li>
        <li><a href="signup.html">Sign up</a></li>
      </ul>`;
  }

  box.innerHTML = `
    <button type="button" class="account__button" aria-expanded="false" aria-controls="account-menu">
      ${greeting}${avatarHtml(student ? student.photo : '')}<span class="visually-hidden">Account menu</span>
    </button>
    <div class="account__menu" id="account-menu" hidden>${menu}</div>`;

  // Mark the page that is open now
  const page = window.location.pathname.split('/').pop();
  const current = box.querySelector('a[href="' + CSS.escape(page) + '"]');
  if (current) {
    current.setAttribute('aria-current', 'page');
  }

  box.querySelector('.account__button').addEventListener('click', function () {
    openAccountMenu(document.getElementById('account-menu').hidden);
  });
  if (student) {
    document.getElementById('logout-button').addEventListener('click', logOut);
  }
}

// Open or close the drop down menu
function openAccountMenu(open) {
  document.getElementById('account-menu').hidden = !open;
  document.querySelector('.account__button').setAttribute('aria-expanded', String(open));
  if (open) {
    document.getElementById('nav-toggle').checked = false; // close the phone menu
  }
}

// Close the menu with a click somewhere else, or with Escape
document.addEventListener('click', function (event) {
  if (!event.target.closest('#account')) {
    openAccountMenu(false);
  }
});
document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape' && !document.getElementById('account-menu').hidden) {
    openAccountMenu(false);
    document.querySelector('.account__button').focus();
  }
});

async function logOut() {
  try {
    await sendData('/api/logout', {});
  } catch (error) {
    console.log(error);
  }
  window.location.href = 'index.html';
}

// Show the icon straight away, the student is added when the server answers
showAccount(null);

// The logged in student, or null (pages wait for this with accountReady.then)
const accountReady = getData('/api/me').then(function (answer) {
  showAccount(answer.student);
  return answer.student;
}).catch(function (error) {
  console.log(error);
  return null;
});

// For pages that need an account: go to the login page if nobody is logged in
async function requireStudent(page) {
  const student = await accountReady;
  if (!student) {
    window.location.replace(accountLink('login.html', page));
  }
  return student;
}


// Escape text before adding it to the page (stops XSS)
function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}


// Date and time helpers

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function dayOf(dateText) {
  return Number(dateText.split('-')[2]);
}

function monthOf(dateText) {
  return monthNames[Number(dateText.split('-')[1]) - 1];
}

function timeOf(timeText) {
  return timeText.slice(0, 5);
}


// Category names shown on the page
const categoryNames = {
  academic: 'Academic',
  arts: 'Arts & Culture',
  cultural: 'Cultural',
  sport: 'Sport & Recreation'
};

// Build a society card, showDetails adds the full info
function societyCardHtml(society, showDetails) {
  const name = escapeHtml(society.name);
  const category = escapeHtml(categoryNames[society.category] || society.category);
  // Join Now opens the membership form with this society selected
  const joinLink = 'membership.html?society=' + society.society_id + '#join-form';

  let details = '';
  let eventsLink = '';

  if (showDetails) {
    // Activities are saved as comma separated text
    let chips = '';
    const activities = String(society.activities || '').split(',');
    for (const activity of activities) {
      if (activity.trim() !== '') {
        chips += '<li>' + escapeHtml(activity.trim()) + '</li>';
      }
    }

    details = `
        <ul class="chips" aria-label="Activities">${chips}</ul>
        <ul class="meta-list">
          <li><strong>Meets</strong> ${escapeHtml(society.meeting_time)}</li>
          <li><strong>Venue</strong> ${escapeHtml(society.venue)}</li>
          <li><strong>Members</strong> ${Number(society.member_count)}</li>
        </ul>`;
    eventsLink = '<a class="link-arrow" href="events.html">Events</a>';
  }

  return `
    <article class="card card--media-top">
      <div class="card__media">
        <img src="images/${escapeHtml(society.image)}" alt="Members of the ${name} at a meeting" loading="lazy" width="800" height="500">
      </div>
      <div class="card__body">
        <span class="tag">${category}</span>
        <h3>${name}</h3>
        <p>${escapeHtml(society.description)}</p>${details}
        <div class="card__footer">
          <a class="btn btn--primary" href="${joinLink}">Join Now <span class="arrow" aria-hidden="true">&rarr;</span></a>
          ${eventsLink}
        </div>
      </div>
    </article>`;
}


// Validation checks, each returns '' when the value is ok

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

// Username: letters, numbers and underscores only
function checkUsername(value) {
  if (!/^[A-Za-z0-9_]{3,30}$/.test(clean(value))) {
    return 'Use 3 to 30 letters, numbers or underscores only.';
  }
  return '';
}

// Basic email format check
function checkEmail(value) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(value))) {
    return 'Enter a valid email address.';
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


// Show a success or error message
function showMessage(box, text) {
  if (text) {
    box.querySelector('p').textContent = text;
  }
  box.hidden = false;
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideMessage(box) {
  box.hidden = true;
}

// Highlight the fields with errors
function showFieldErrors(form, errors) {
  let firstProblem = null;

  for (const name in errors) {
    const field = form.elements[name];
    if (!field) {
      continue;
    }
    const group = field.closest('.form-group');
    group.classList.add('is-invalid');

    // Add the error message under the field
    let message = group.querySelector('.field-error');
    if (!message) {
      message = document.createElement('span');
      message.className = 'field-error';
      group.appendChild(message);
    }
    message.textContent = errors[name];

    if (!firstProblem) {
      firstProblem = field;
    }
  }

  if (firstProblem) {
    firstProblem.focus();
  }
}

// Clear the error styles
function clearFieldErrors(form) {
  const groups = form.querySelectorAll('.form-group');
  for (const group of groups) {
    group.classList.remove('is-invalid');
  }
}

// Clear errors while typing and on reset
function tidyFormWhileUsing(form, successBox) {
  form.addEventListener('input', function (event) {
    const group = event.target.closest('.form-group');
    if (group) {
      group.classList.remove('is-invalid');
    }
    hideMessage(successBox);
  });

  form.addEventListener('reset', function () {
    clearFieldErrors(form);
  });
}

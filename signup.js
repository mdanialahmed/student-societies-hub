// Sign up page

const form = document.getElementById('signup-form');
const errorBox = document.getElementById('signup-error');

// Use our own error messages instead of the browser ones
form.noValidate = true;

// Show the courses and years for the chosen level
function showCoursesForLevel() {
  const level = form.elements['level'].value;
  const courseMenu = form.elements['course'];
  const yearMenu = form.elements['year_of_study'];

  // Course menu, from the lists in courses.js
  let options = '<option value="">Select your course</option>';
  for (const course of courseGroups[level] || []) {
    options += '<option>' + escapeHtml(course) + '</option>';
  }
  if (level === '') {
    options = '<option value="">Select your level of study first</option>';
  }
  courseMenu.innerHTML = options;
  courseMenu.disabled = level === '';

  // Year menu: postgraduates have one choice, undergraduates years 1 to 5
  if (level === 'Postgraduate') {
    yearMenu.innerHTML = '<option value="PG">Postgraduate</option>';
  } else {
    yearMenu.innerHTML = '<option value="">Select year</option>';
    for (let year = 1; year <= 5; year++) {
      yearMenu.innerHTML += '<option value="' + year + '">Year ' + year + '</option>';
    }
  }

  // Old error messages no longer apply to the new lists
  courseMenu.closest('.form-group').classList.remove('is-invalid');
  yearMenu.closest('.form-group').classList.remove('is-invalid');
}

form.elements['level'].addEventListener('change', showCoursesForLevel);
showCoursesForLevel();

// Keep the page to return to when switching to log in
document.getElementById('login-link').href = 'login.html' + window.location.search;

// Already logged in? Continue to the next page
accountReady.then(function (student) {
  if (student) {
    window.location.replace(nextPage());
  }
});

// Clear errors while typing
form.addEventListener('input', function (event) {
  event.target.closest('.form-group').classList.remove('is-invalid');
});

// Show the password only while the checkbox is pressed and held
for (const label of form.querySelectorAll('.show-password')) {
  const box = label.querySelector('input');
  const field = label.closest('.form-group').querySelector('input[name]');

  function showPassword(visible) {
    box.checked = visible;
    field.type = visible ? 'text' : 'password';
  }

  // Mouse and touch
  label.addEventListener('pointerdown', () => showPassword(true));
  for (const name of ['pointerup', 'pointercancel', 'blur']) {
    window.addEventListener(name, () => showPassword(false));
  }

  // Keyboard: hold the space bar
  box.addEventListener('keydown', (event) => {
    if (event.key === ' ') {
      showPassword(true);
    }
  });
  box.addEventListener('keyup', () => showPassword(false));
  box.addEventListener('blur', () => showPassword(false));

  // A normal click must not leave the box ticked, a long press must not open a menu
  label.addEventListener('click', (event) => event.preventDefault());
  label.addEventListener('contextmenu', (event) => event.preventDefault());
}

// Check the email and passwords as soon as the visitor leaves the field
form.addEventListener('change', function () {
  const value = (name) => form.elements[name].value;
  const messages = {
    email: value('email') && value('student_id') ? checkStudentEmail(value('email'), value('student_id')) : '',
    password: value('password') ? checkPassword(value('password')) : '',
    password_again: value('password_again') && value('password_again') !== value('password') ? 'The two passwords are not the same.' : ''
  };
  for (const name in messages) {
    const group = form.elements[name].closest('.form-group');
    if (messages[name] !== '') {
      group.querySelector('.field-error').textContent = messages[name];
      group.classList.add('is-invalid');
    } else if (value(name) !== '') {
      group.classList.remove('is-invalid');
    }
  }
});

// Validate the sign up form
function checkSignupForm(data) {
  const messages = {
    full_name: checkFullName(data.full_name),
    student_id: checkStudentId(data.student_id),
    level: checkLevel(data.level),
    course: checkCourse(data.course, data.level),
    year_of_study: checkYear(data.year_of_study),
    phone: checkPhone(data.phone),
    email: checkStudentEmail(data.email, data.student_id),
    password: checkPassword(data.password),
    password_again: '',
    consent: ''
  };
  if (form.elements['password_again'].value !== data.password) {
    messages.password_again = 'The two passwords are not the same.';
  }
  if (!data.consent) {
    messages.consent = 'You must agree to continue.';
  }
  return removeEmpty(messages);
}

// Submit the sign up form
form.addEventListener('submit', async function (event) {
  event.preventDefault(); // stop the page reloading
  hideMessage(errorBox);
  clearFieldErrors(form);

  // Collect the form values
  const data = {
    full_name: form.elements['full_name'].value.trim(),
    student_id: form.elements['student_id'].value.trim(),
    level: form.elements['level'].value,
    course: form.elements['course'].value,
    year_of_study: form.elements['year_of_study'].value,
    phone: form.elements['phone'].value.trim(),
    email: form.elements['email'].value.trim(),
    password: form.elements['password'].value,
    consent: form.elements['consent'].checked
  };

  // Check the form first
  const errors = checkSignupForm(data);
  if (Object.keys(errors).length > 0) {
    showMessage(errorBox, 'Please check the highlighted fields and try again.');
    showFieldErrors(form, errors);
    return;
  }

  // Disable the button so it cannot be clicked twice
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;

  try {
    const result = await sendData('/api/signup', data);

    if (result.ok) {
      window.location.href = nextPage(); // signed up and logged in
      return;
    }
    if (result.answer.errors) {
      showMessage(errorBox, 'Please check the highlighted fields and try again.');
      showFieldErrors(form, result.answer.errors);
    } else {
      showMessage(errorBox, result.answer.message);
    }
  } catch (error) {
    console.log(error);
    showMessage(errorBox, 'The server could not be reached. Check that it is running, then try again.');
  }

  button.disabled = false;
});

// Log in page

const form = document.getElementById('login-form');
const errorBox = document.getElementById('login-error');

// Use our own error messages instead of the browser ones
form.noValidate = true;

// Keep the page to return to when switching to sign up
document.getElementById('signup-link').href = 'signup.html' + window.location.search;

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

// Submit the login form
form.addEventListener('submit', async function (event) {
  event.preventDefault(); // stop the page reloading
  hideMessage(errorBox);
  clearFieldErrors(form);

  // Check the form first
  const errors = removeEmpty({
    student_id: checkStudentId(form.elements['student_id'].value),
    password: form.elements['password'].value === '' ? 'Enter your password.' : ''
  });
  if (Object.keys(errors).length > 0) {
    showFieldErrors(form, errors);
    return;
  }

  // Disable the button so it cannot be clicked twice
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;

  try {
    const result = await sendData('/api/login', {
      student_id: form.elements['student_id'].value.trim(),
      password: form.elements['password'].value
    });

    if (result.ok) {
      window.location.href = nextPage();
      return;
    }
    showMessage(errorBox, result.answer.message);
  } catch (error) {
    console.log(error);
    showMessage(errorBox, 'The server could not be reached. Check that it is running, then try again.');
  }

  button.disabled = false;
});

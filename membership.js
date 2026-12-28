// Membership page

// Page elements
const form = document.getElementById('membership-form');
const successBox = document.getElementById('membership-success');
const errorBox = document.getElementById('membership-error');

// Use our own error messages instead of the browser ones
form.noValidate = true;

// Clear errors while typing
tidyFormWhileUsing(form, successBox);


// Show the form to logged in students, others are asked to log in first
accountReady.then(function (student) {
  document.getElementById('join-login').hidden = Boolean(student);
  document.getElementById('join-account').hidden = !student;

  if (student) {
    document.getElementById('join-details').textContent =
      student.full_name + ' (' + student.student_id + '), ' + student.email;
    focusFirstFieldIfOpen();
    return;
  }

  // Come back to the same society after logging in
  const page = 'membership.html' + window.location.search + '#join-form';
  document.getElementById('join-login-link').href = accountLink('login.html', page);
  document.getElementById('join-signup-link').href = accountLink('signup.html', page);
});


// Fill the society dropdown
async function loadSocietyOptions() {
  const select = form.elements['society'];

  try {
    const societies = await getData('/api/societies');

    let options = '<option value="">Choose a society</option>';
    for (const society of societies) {
      options += '<option value="' + society.society_id + '">' + escapeHtml(society.name) + '</option>';
    }
    select.innerHTML = options;

    // Select the society from the Join Now link
    const params = new URLSearchParams(window.location.search);
    const chosen = params.get('society');
    if (chosen) {
      select.value = chosen;
    }
  } catch (error) {
    console.log(error);
    showMessage(errorBox, 'The societies could not be loaded. Check that the server is running, then refresh the page.');
  }
}


// Validate the membership form
function checkMembershipForm() {
  const messages = {
    society: checkChoice(form.elements['society'].value, 'Choose a society.'),
    consent: ''
  };

  if (!form.elements['consent'].checked) {
    messages.consent = 'You must agree to continue.';
  }

  return removeEmpty(messages);
}


// Submit the membership form
form.addEventListener('submit', async function (event) {
  event.preventDefault(); // stop the page reloading
  hideMessage(successBox);
  hideMessage(errorBox);
  clearFieldErrors(form);

  // Check the form first
  const errors = checkMembershipForm();
  if (Object.keys(errors).length > 0) {
    showFieldErrors(form, errors);
    showMessage(errorBox, 'Please check the highlighted fields and try again.');
    return;
  }

  // Collect the form values
  const data = {
    society: form.elements['society'].value,
    consent: form.elements['consent'].checked
  };

  // Society name for the success message
  const select = form.elements['society'];
  const societyName = select.options[select.selectedIndex].text;

  // Disable the button so it cannot be clicked twice
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;

  try {
    const result = await sendData('/api/membership', data);

    if (result.ok) {
      // saved in MySQL
      showMessage(successBox, 'Welcome aboard! You have joined ' + societyName + '.');
      form.reset();
    } else if (result.answer.errors) {
      // field errors from the server
      showFieldErrors(form, result.answer.errors);
      showMessage(errorBox, 'Please check the highlighted fields and try again.');
    } else {
      // other errors, like already registered
      showMessage(errorBox, result.answer.message);
    }
  } catch (error) {
    console.log(error);
    showMessage(errorBox, 'The server could not be reached. Check that it is running, then try again.');
  }

  button.disabled = false;
});


// Popup form: focus the first field and close it with Escape

function focusFirstFieldIfOpen() {
  if (window.location.hash === '#join-form') {
    form.elements['society'].focus();
  }
}

window.addEventListener('hashchange', focusFirstFieldIfOpen);

// Also check when the page first loads
window.addEventListener('load', focusFirstFieldIfOpen);

document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape' && window.location.hash === '#join-form') {
    window.location.hash = ''; // same as clicking the X
  }
});


// Load the societies when the page opens
loadSocietyOptions();

// Event booking page

// Page elements
const form = document.getElementById('booking-form');
const successBox = document.getElementById('booking-success');
const errorBox = document.getElementById('booking-error');
const eventListBox = document.querySelector('.event-list');

// Events loaded from the server
let allEvents = [];

// The logged in student, or null
let currentStudent = null;

// Has the student joined the society that runs this event?
function isMember(societyEvent) {
  return currentStudent !== null && currentStudent.societies.includes(societyEvent.society_id);
}

// Use our own error messages instead of the browser ones
form.noValidate = true;

// Date and time are filled in from the chosen event
form.elements['event_date'].readOnly = true;
form.elements['event_time'].readOnly = true;

// Add a hint next to the date and time labels
for (const name of ['event_date', 'event_time']) {
  const label = form.elements[name].closest('.form-group').querySelector('label');
  label.insertAdjacentHTML('afterend', '<span class="hint">Filled in automatically</span>');
}

// Clear errors while typing
tidyFormWhileUsing(form, successBox);


// Show the form to logged in students, others are asked to log in first
accountReady.then(function (student) {
  document.getElementById('booking-login').hidden = Boolean(student);
  document.getElementById('booking-account').hidden = !student;

  if (student) {
    document.getElementById('booking-details').textContent =
      student.full_name + ' (' + student.student_id + '), ' + student.email;
    return;
  }

  // Come back to the same event after logging in
  const page = 'events.html' + window.location.search + '#booking';
  document.getElementById('booking-login-link').href = accountLink('login.html', page);
  document.getElementById('booking-signup-link').href = accountLink('signup.html', page);
});


// Show the list of events
function showEventList() {
  let html = '';

  for (const societyEvent of allEvents) {
    // Places left text
    const places = Number(societyEvent.places_left);
    let placesText = places + ' places left';
    if (places === 1) {
      placesText = '1 place left';
    }
    if (places <= 0) {
      placesText = 'Fully booked';
    }

    // Warning colour when only a few places are left
    let placesClass = 'places';
    if (places <= 10) {
      placesClass = 'places places--low';
    }

    // Logged in students get a link to join the societies they are not in yet
    let joinLink = '';
    if (currentStudent && !isMember(societyEvent)) {
      joinLink = '<p><a href="membership.html?society=' + societyEvent.society_id + '#join-form">Join this society to book</a></p>';
    }

    const day = dayOf(societyEvent.event_date);
    const month = monthOf(societyEvent.event_date);

    html += `
      <article class="event-item">
        <div class="event-date" aria-hidden="true"><span class="d">${day}</span><span class="m">${month}</span></div>
        <div>
          <span class="tag">${escapeHtml(societyEvent.society_name)}</span>
          <h3>${escapeHtml(societyEvent.title)}</h3>
          <p><span class="visually-hidden">${day} ${month}, </span>${timeOf(societyEvent.start_time)} &ndash; ${timeOf(societyEvent.end_time)} &middot; ${escapeHtml(societyEvent.venue)}</p>
          <p class="${placesClass}">${placesText}</p>
          ${joinLink}
        </div>
      </article>`;
  }

  eventListBox.innerHTML = html;
}


// Fill the event dropdown
function fillEventDropdown() {
  const select = form.elements['event'];

  let options = '<option value="">Choose an event</option>';
  for (const societyEvent of allEvents) {
    let label = societyEvent.title + ' - ' + societyEvent.society_name +
                ' (' + dayOf(societyEvent.event_date) + ' ' + monthOf(societyEvent.event_date) + ')';
    let disabled = '';

    // a full event cannot be chosen
    if (Number(societyEvent.places_left) <= 0) {
      label += ' - fully booked';
      disabled = ' disabled';
    }

    // only events of joined societies can be chosen
    if (!isMember(societyEvent)) {
      label += ' - members only';
      disabled = ' disabled';
    }

    options += '<option value="' + societyEvent.event_id + '"' + disabled + '>' + escapeHtml(label) + '</option>';
  }
  select.innerHTML = options;
}


// Load the events from the server
async function loadEvents() {
  eventListBox.innerHTML = '<p>Loading events...</p>';

  try {
    currentStudent = await accountReady;
    allEvents = await getData('/api/events');
  } catch (error) {
    console.log(error);
    eventListBox.innerHTML = '<p>The events could not be loaded. Check that the server is running.</p>';
    showMessage(errorBox, 'The events could not be loaded. Check that the server is running, then refresh the page.');
    return;
  }

  if (allEvents.length === 0) {
    eventListBox.innerHTML = '<p>There are no events yet. Please check back soon.</p>';
    return;
  }

  showEventList();
  fillEventDropdown();
}


// Fill in the date and time for the chosen event
form.elements['event'].addEventListener('change', function () {
  const chosenId = Number(form.elements['event'].value);

  // find the event the visitor chose
  let chosen = null;
  for (const societyEvent of allEvents) {
    if (societyEvent.event_id === chosenId) {
      chosen = societyEvent;
    }
  }

  if (chosen) {
    form.elements['event_date'].value = chosen.event_date;
    form.elements['event_time'].value = timeOf(chosen.start_time);
  } else {
    form.elements['event_date'].value = '';
    form.elements['event_time'].value = '';
  }
});


// Validate the booking form
function checkBookingForm() {
  return removeEmpty({ event: checkChoice(form.elements['event'].value, 'Choose an event.') });
}


// Submit the booking
form.addEventListener('submit', async function (event) {
  event.preventDefault(); // stop the page reloading
  hideMessage(successBox);
  hideMessage(errorBox);
  clearFieldErrors(form);

  // Check the form first
  const errors = checkBookingForm();
  if (Object.keys(errors).length > 0) {
    showFieldErrors(form, errors);
    showMessage(errorBox, 'Please check the highlighted fields and try again.');
    return;
  }

  // Collect the form values
  const data = { event: form.elements['event'].value };

  // Event name for the success message
  const select = form.elements['event'];
  const eventName = select.options[select.selectedIndex].text;

  // Disable the button so it cannot be clicked twice
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;

  try {
    const result = await sendData('/api/bookings', data);

    if (result.ok) {
      // saved in MySQL
      showMessage(successBox, 'Your place is reserved: ' + eventName + '.');
      form.reset();
      loadEvents(); // refresh the places left
    } else if (result.answer.errors) {
      // field errors from the server
      showFieldErrors(form, result.answer.errors);
      showMessage(errorBox, 'Please check the highlighted fields and try again.');
    } else {
      // other errors, like fully booked
      showMessage(errorBox, result.answer.message);
    }
  } catch (error) {
    console.log(error);
    showMessage(errorBox, 'The server could not be reached. Check that it is running, then try again.');
  }

  button.disabled = false;
});


// Load the events when the page opens
// and select the event from a chatbot booking link (events.html?event=1)
loadEvents().then(function () {
  const chosen = new URLSearchParams(window.location.search).get('event');
  if (!chosen || !/^[0-9]+$/.test(chosen)) {
    return;                                    // no event in the address
  }
  const select = form.elements['event'];
  const option = select.querySelector('option[value="' + chosen + '"]');
  if (option && !option.disabled) {            // a full event cannot be chosen
    select.value = chosen;
    select.dispatchEvent(new Event('change')); // runs the code that fills in the date and time
  }

  // Explain why the event from the link cannot be booked
  const linked = allEvents.find((societyEvent) => societyEvent.event_id === Number(chosen));
  if (linked && currentStudent && !isMember(linked)) {
    showMessage(errorBox, 'You are not a member of the ' + linked.society_name + '. Please join it first to book this event.');
  }
});

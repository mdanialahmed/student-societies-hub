// Profile settings page

const usernameForm = document.getElementById('username-form');
const successBox = document.getElementById('profile-success');
const errorBox = document.getElementById('profile-error');
const chooseButton = document.getElementById('photo-choose');
const removeButton = document.getElementById('photo-remove');
const fileInput = document.getElementById('photo-file');

const PHOTO_SIZE = 400; // width and height of the saved photo in pixels

let currentStudent = null;

// Use our own error messages instead of the browser ones
usernameForm.noValidate = true;
tidyFormWhileUsing(usernameForm, successBox);


// Show the photo here and in the header
function showPhoto() {
  document.getElementById('photo-preview').innerHTML = avatarHtml(currentStudent.photo);
  chooseButton.textContent = currentStudent.photo ? 'Change photo' : 'Add photo';
  removeButton.hidden = !currentStudent.photo;
  showAccount(currentStudent);
}

// Show the details from the account
function showDetails() {
  const year = currentStudent.year_of_study === 'PG' ? 'Postgraduate' : 'Year ' + currentStudent.year_of_study;
  const details = {
    'Full name': currentStudent.full_name,
    'Student ID': currentStudent.student_id,
    'Email': currentStudent.email,
    'Course': currentStudent.course,
    'Year of study': year,
    'Phone': currentStudent.phone
  };
  let html = '';
  for (const name in details) {
    html += '<div><dt>' + name + '</dt><dd>' + escapeHtml(details[name]) + '</dd></div>';
  }
  document.getElementById('details').innerHTML = html;
}

function hideMessages() {
  hideMessage(successBox);
  hideMessage(errorBox);
}


// Save the username
usernameForm.addEventListener('submit', async function (event) {
  event.preventDefault(); // stop the page reloading
  hideMessages();
  clearFieldErrors(usernameForm);

  const username = clean(usernameForm.elements['username'].value);
  const errors = removeEmpty({ username: checkUsername(username) });
  if (Object.keys(errors).length > 0) {
    showFieldErrors(usernameForm, errors);
    return;
  }

  const button = usernameForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const result = await sendData('/api/username', { username: username });
    if (result.ok) {
      currentStudent.username = result.answer.username;
      showAccount(currentStudent);
      showMessage(successBox, 'Your username is now @' + result.answer.username + '.');
    } else if (result.answer.errors) {
      showFieldErrors(usernameForm, result.answer.errors);
    } else {
      showMessage(errorBox, result.answer.message);
    }
  } catch (error) {
    console.log(error);
    showMessage(errorBox, 'The server could not be reached. Check that it is running, then try again.');
  }
  button.disabled = false;
});


// Crop the picture to a small square JPEG
async function makeSquarePhoto(file) {
  const picture = await createImageBitmap(file);
  const side = Math.min(picture.width, picture.height);
  const canvas = document.createElement('canvas');
  canvas.width = PHOTO_SIZE;
  canvas.height = PHOTO_SIZE;

  const pen = canvas.getContext('2d');
  pen.fillStyle = '#ffffff'; // behind see-through pictures
  pen.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE);
  pen.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side,
                0, 0, PHOTO_SIZE, PHOTO_SIZE);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
}

// Send a photo change to the server, photo is null to remove it
async function savePhoto(photo) {
  chooseButton.disabled = true;
  removeButton.disabled = true;
  try {
    const options = photo
      ? { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: photo }
      : { method: 'DELETE' };
    const response = await fetch('/api/photo', options);
    const answer = await response.json();
    if (response.ok) {
      // the number makes the browser load the new photo
      currentStudent.photo = photo ? '/api/photo?v=' + Date.now() : '';
      showPhoto();
      showMessage(successBox, photo ? 'Your profile photo was saved.' : 'Your profile photo was removed.');
    } else {
      showMessage(errorBox, answer.message);
    }
  } catch (error) {
    console.log(error);
    showMessage(errorBox, 'The server could not be reached. Check that it is running, then try again.');
  }
  chooseButton.disabled = false;
  removeButton.disabled = false;
}

chooseButton.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', async function () {
  const file = fileInput.files[0];
  fileInput.value = ''; // so the same file can be chosen again
  if (!file) {
    return;
  }
  hideMessages();

  let photo = null;
  try {
    photo = await makeSquarePhoto(file);
  } catch (error) {
    console.log(error);
  }
  if (!photo) {
    showMessage(errorBox, 'That file could not be opened as a picture. Please choose a JPG, PNG or WebP file.');
    return;
  }
  savePhoto(photo);
});

removeButton.addEventListener('click', function () {
  hideMessages();
  savePhoto(null);
});


// Fill in the page
requireStudent('profile.html').then(function (student) {
  if (!student) {
    return; // the login page is opening
  }
  currentStudent = student;
  usernameForm.elements['username'].value = student.username;
  showPhoto();
  showDetails();
  document.getElementById('profile').hidden = false;
});

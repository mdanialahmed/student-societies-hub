// My societies page

const listBox = document.getElementById('my-societies');

// One card for each society the student has joined
function mySocietyHtml(society) {
  const joined = dayOf(society.joined_on) + ' ' + monthOf(society.joined_on) + ' ' + society.joined_on.slice(0, 4);
  return `
    <article class="card card--media-top">
      <div class="card__media"><img src="images/${escapeHtml(society.image)}" alt="" loading="lazy" width="800" height="500"></div>
      <div class="card__body">
        <span class="tag">${escapeHtml(categoryNames[society.category] || society.category)}</span>
        <h2>${escapeHtml(society.name)}</h2>
        <ul class="meta-list">
          <li><strong>Meets</strong> ${escapeHtml(society.meeting_time)}</li>
          <li><strong>Venue</strong> ${escapeHtml(society.venue)}</li>
          <li><strong>Joined</strong> ${joined}</li>
        </ul>
        <div class="card__footer"><a class="link-arrow" href="events.html">Book an event</a></div>
      </div>
    </article>`;
}

async function loadMySocieties() {
  if (!await requireStudent('my-societies.html')) {
    return; // the login page is opening
  }
  try {
    const societies = await getData('/api/my-societies');
    if (societies.length === 0) {
      listBox.innerHTML = '<div class="empty"><h2>No societies yet</h2><p>When you join a society, it is shown here.</p>' +
                          '<a class="btn btn--primary" href="societies.html">Browse societies</a></div>';
      return;
    }
    listBox.innerHTML = '<div class="grid grid--3">' + societies.map(mySocietyHtml).join('') + '</div>';
  } catch (error) {
    console.log(error);
    listBox.innerHTML = '<p>Your societies could not be loaded. Check that the server is running.</p>';
  }
}

loadMySocieties();

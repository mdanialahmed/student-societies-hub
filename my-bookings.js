// My bookings page

const listBox = document.getElementById('my-bookings');

// Today's date like the dates from MySQL, e.g. 2026-12-25
function todayText() {
  const now = new Date();
  return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
}

function bookingHtml(booking) {
  const day = dayOf(booking.event_date);
  const month = monthOf(booking.event_date);
  return `
    <article class="event-item">
      <div class="event-date" aria-hidden="true"><span class="d">${day}</span><span class="m">${month}</span></div>
      <div>
        <span class="tag">${escapeHtml(booking.society_name)}</span>
        <h3>${escapeHtml(booking.title)}</h3>
        <p>${day} ${month} ${booking.event_date.slice(0, 4)}, ${timeOf(booking.start_time)} &ndash; ${timeOf(booking.end_time)} &middot; ${escapeHtml(booking.venue)}</p>
      </div>
    </article>`;
}

// A heading and its list of bookings
function bookingGroupHtml(title, bookings) {
  return '<h2>' + title + '</h2><div class="event-list booking-group">' + bookings.map(bookingHtml).join('') + '</div>';
}

async function loadMyBookings() {
  if (!await requireStudent('my-bookings.html')) {
    return; // the login page is opening
  }
  try {
    const bookings = await getData('/api/my-bookings');
    if (bookings.length === 0) {
      listBox.innerHTML = '<div class="empty"><h2>No bookings yet</h2><p>When you book an event, it is shown here.</p>' +
                          '<a class="btn btn--primary" href="events.html">See the events</a></div>';
      return;
    }

    const today = todayText();
    const upcoming = bookings.filter((booking) => booking.event_date >= today);
    const past = bookings.filter((booking) => booking.event_date < today).reverse(); // newest first
    let html = '';
    if (upcoming.length > 0) {
      html += bookingGroupHtml('Upcoming', upcoming);
    }
    if (past.length > 0) {
      html += bookingGroupHtml('Past events', past);
    }
    listBox.innerHTML = html;
  } catch (error) {
    console.log(error);
    listBox.innerHTML = '<p>Your bookings could not be loaded. Check that the server is running.</p>';
  }
}

loadMyBookings();

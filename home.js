// Home page, shows the 3 most popular societies

async function loadFeaturedSocieties() {
  const box = document.getElementById('featured-societies');

  try {
    const societies = await getData('/api/societies');

    let html = '';
    for (const society of societies.slice(0, 3)) {
      html += societyCardHtml(society, false); // short card
    }
    box.innerHTML = html;
  } catch (error) {
    console.log(error);
    box.innerHTML = '<p>The societies could not be loaded. Check that the server is running.</p>';
  }
}

loadFeaturedSocieties();

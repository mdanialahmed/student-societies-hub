// Societies page

// Page elements
const societyListBox = document.getElementById('society-list');
const searchForm = document.querySelector('.filter-bar');
const countBox = document.querySelector('.result-count');


// Show how many societies were found
function showCount(number) {
  let word = 'societies';
  if (number === 1) {
    word = 'society';
  }
  countBox.innerHTML = 'Showing <strong>' + number + '</strong> ' + word;
}


// Load the societies and show them as cards
async function loadSocieties() {
  // Read the search box and category
  const search = document.getElementById('q').value.trim();
  const category = document.getElementById('category').value;

  // Build the API url with the filters
  const url = '/api/societies?search=' + encodeURIComponent(search) +
              '&category=' + encodeURIComponent(category);

  societyListBox.innerHTML = '<p>Loading societies...</p>';

  try {
    const societies = await getData(url);

    // No results
    if (societies.length === 0) {
      societyListBox.innerHTML = '<p>No societies match your search. Try a different word or choose All categories.</p>';
      showCount(0);
      return;
    }

    // One card for each society
    let html = '';
    for (const society of societies) {
      html += societyCardHtml(society, true); // full card
    }
    societyListBox.innerHTML = html;
    showCount(societies.length);
  } catch (error) {
    console.log(error);
    societyListBox.innerHTML = '<p>The societies could not be loaded. Check that the server is running.</p>';
  }
}


// Search when the form is submitted
searchForm.addEventListener('submit', function (event) {
  event.preventDefault(); // stop the page reloading
  loadSocieties();
});

// Search again when the category changes
document.getElementById('category').addEventListener('change', loadSocieties);

// Load all the societies when the page opens
loadSocieties();

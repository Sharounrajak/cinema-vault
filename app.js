// Replace with your free TMDB API key
const TMDB_API_KEY = 'f9dafd8b793cf49ef08afce55d702937'; 

const resultsSection = document.getElementById("results-section");
const resultsCount = document.getElementById("results-count");
const resultsGrid = document.getElementById("results-grid");

// Generates a Bootstrap Card for the Search Results
function createMovieCard(movie) {
  const posterUrl = movie.poster_path 
      ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` 
      : 'https://via.placeholder.com/500x750?text=No+Poster';

  const year = movie.release_date ? movie.release_date.substring(0, 4) : 'Unknown';
  const safeTitle = movie.title.replace(/'/g, "\\'");

  return `
  <div class="col">
    <div class="card h-100 text-bg-dark movie-card shadow">
      <div class="poster-wrapper">
        <img src="${posterUrl}" alt="${movie.title}">
      </div>
      <div class="card-body d-flex flex-column p-3">
        <h5 class="card-title text-truncate fs-6 fw-bold mb-1" title="${movie.title}">${movie.title}</h5>
        <p class="card-text text-secondary small mb-3">${year}</p>
        <div class="mt-auto">
          <button class="btn btn-outline-light btn-sm w-100 fw-medium" onclick="saveMovie('${movie.id}', '${safeTitle}', '${year}', '${posterUrl}')">
            <i class="fas fa-plus me-1"></i> Add to List
          </button>
        </div>
      </div>
    </div>
  </div>
  `;
}

function showResults(movies) {
  // Use Bootstrap's display utility classes instead of inline styles
  resultsSection.classList.remove('d-none');
  resultsSection.classList.add('d-block');
  resultsCount.textContent = `${movies.length} matches`;

  let html = "";
  for (let movie of movies) {
    html += createMovieCard(movie);
  }
  resultsGrid.innerHTML = html;
}

// Search Logic
const searchInput = document.getElementById("search-input"); 
const searchBtn = document.getElementById("search-btn");
const searchError = document.getElementById("search-error");

const searchMovies = async (query) => {
  const trimmed = query.trim();
  if(trimmed === ""){
    searchError.textContent = "Please type a movie name to search.";
    searchError.classList.remove('d-none');
    return;
  }

  searchError.classList.add('d-none');
  searchBtn.innerHTML = `<i class="fas fa-spinner fa-spin me-2"></i>Searching...`;

  try {
    const response = await fetch(
      `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(trimmed)}`
    );

    const data = await response.json();
    searchBtn.innerHTML = `<i class="fas fa-search me-2"></i>Search`;
    
    if(!data.results || data.results.length === 0) {
      searchError.textContent = `No results found for "${trimmed}". Try another search.`;
      searchError.classList.remove('d-none');
      resultsSection.classList.add('d-none');
      return;
    }

    showResults(data.results.slice(0, 12));
  } catch(error) {
    searchBtn.innerHTML = `<i class="fas fa-search me-2"></i>Search`;
    searchError.textContent = "Network error. Check your connection.";
    searchError.classList.remove('d-none');
    console.error(error);
  }
};

searchBtn.addEventListener("click", () => searchMovies(searchInput.value));
searchInput.addEventListener("keydown", (event) => {
  if(event.key === "Enter") searchMovies(searchInput.value);
});

// Saved Movies Logic
let savedMovies = [];
const savedSection = document.getElementById("saved-section");
const savedGrid = document.getElementById("saved-grid");
const savedCount = document.getElementById("saved-count");
const savedLabel = document.getElementById("saved-label");

// Generates a Bootstrap Card for the Saved List (Different Button)
function createSavedCard(movie){
  return `
  <div class="col">
    <div class="card h-100 text-bg-dark movie-card shadow">
      <div class="poster-wrapper">
        <img src="${movie.posterUrl}" alt="${movie.title}">
      </div>
      <div class="card-body d-flex flex-column p-3">
        <h5 class="card-title text-truncate fs-6 fw-bold mb-1" title="${movie.title}">${movie.title}</h5>
        <p class="card-text text-secondary small mb-3">${movie.year}</p>
        <div class="mt-auto">
          <button class="btn btn-danger btn-sm w-100 fw-medium" onclick="removeMovie('${movie.id}')">
            <i class="fas fa-trash me-1"></i> Remove
          </button>
        </div>
      </div>
    </div>
  </div>
  `;
}

function showSaved() {
  if(savedMovies.length === 0){
    savedSection.classList.add('d-none');
    savedCount.textContent = "0";
    return;
  }

  savedSection.classList.remove('d-none');
  savedSection.classList.add('d-block');
  
  savedCount.textContent = savedMovies.length;
  savedLabel.textContent = `${savedMovies.length} items`;

  let html = "";
  for (let movie of savedMovies){
    html += createSavedCard(movie);
  }
  savedGrid.innerHTML = html;
}

function saveMovie(id, title, year, posterUrl) {
  const alreadyExists = savedMovies.some(movie => movie.id === id);
  if (alreadyExists) return;

  savedMovies.push({ id, title, year, posterUrl });
  showSaved();
  savedSection.scrollIntoView({behavior: "smooth"});
}

function removeMovie(id) {
  const position = savedMovies.findIndex((movie) => movie.id === id);
  if(position !== -1) savedMovies.splice(position, 1);
  showSaved();
}
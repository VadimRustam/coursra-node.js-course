/**
 * TravelBloom Application Script
 * Handles JSON data fetching, keyword search, clear action, and contact form validation.
 */

const DATA_URL = 'travel_recommendation_api.json';
const DEFAULT_CONTACT_RECIPIENT = 'travelbloom.team@example.com';

let cachedTravelData = null;

document.addEventListener('DOMContentLoaded', () => {
  initHomeSearch();
  initContactForm();
});

/* ==========================================================================
   Home Page Search & Recommendations
   ========================================================================== */

function initHomeSearch() {
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('btnSearch');
  const clearBtn = document.getElementById('btnClear');
  const exploreBtn = document.getElementById('exploreBtn');
  const tagChips = document.querySelectorAll('.tag-chip');

  if (!searchInput || !searchBtn || !clearBtn) {
    return;
  }

  // Preload recommendation dataset silently on Home page load
  loadTravelData().catch((error) => {
    console.error('Initial data preload failed:', error);
  });

  searchBtn.addEventListener('click', () => {
    handleSearch(searchInput.value);
  });

  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleSearch(searchInput.value);
    }
  });

  clearBtn.addEventListener('click', () => {
    clearRecommendations(searchInput);
  });

  if (exploreBtn) {
    exploreBtn.addEventListener('click', (event) => {
      event.preventDefault();
      searchInput.focus();
    });
  }

  tagChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const query = chip.dataset.query || '';
      searchInput.value = query;
      handleSearch(query);
    });
  });
}

async function loadTravelData() {
  if (cachedTravelData) {
    return cachedTravelData;
  }

  const response = await fetch(DATA_URL);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} while loading ${DATA_URL}`);
  }

  const data = await response.json();
  cachedTravelData = data;
  return data;
}

function normalizeQuery(rawQuery) {
  return String(rawQuery || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

async function handleSearch(rawQuery) {
  const query = normalizeQuery(rawQuery);
  const resultsContainer = document.getElementById('recommendationResults');
  const resultsHeader = document.getElementById('resultsHeader');
  const resultsTitle = document.getElementById('resultsTitle');
  const resultsSubtitle = document.getElementById('resultsSubtitle');

  if (!resultsContainer) {
    return;
  }

  if (!query) {
    resultsContainer.innerHTML = '';
    if (resultsHeader) {
      resultsHeader.classList.add('hidden');
    }
    showStatusMessage(
      'Please Enter a Search Keyword',
      'Try searching for "beach", "temple", "country", or a country name like "Japan", "Australia", or "Brazil".',
      false
    );
    return;
  }

  let data;
  try {
    data = await loadTravelData();
  } catch (error) {
    console.error('Failed to fetch travel recommendations:', error);
    resultsContainer.innerHTML = '';
    if (resultsHeader) {
      resultsHeader.classList.add('hidden');
    }
    showStatusMessage(
      'Unable to Load Recommendations',
      'Could not load destination data from travel_recommendation_api.json. If opening via file://, please serve the site through a local HTTP server or GitHub Pages.',
      true
    );
    return;
  }

  const matchResult = findRecommendations(data, query);

  if (matchResult.items.length === 0) {
    resultsContainer.innerHTML = '';
    if (resultsHeader) {
      resultsHeader.classList.add('hidden');
    }
    showStatusMessage(
      'No Recommendations Found',
      `No destinations matched "${rawQuery.trim()}". Try "beach", "temple", "country", or "Japan", "Australia", "Brazil".`,
      false
    );
    return;
  }

  hideStatusMessage();
  if (resultsHeader && resultsTitle && resultsSubtitle) {
    resultsTitle.textContent = matchResult.heading;
    resultsSubtitle.textContent = matchResult.subtitle;
    resultsHeader.classList.remove('hidden');
  }

  renderRecommendationCards(resultsContainer, matchResult.items);
}

function findRecommendations(data, query) {
  const beaches = Array.isArray(data.beaches) ? data.beaches : [];
  const temples = Array.isArray(data.temples) ? data.temples : [];
  const countries = Array.isArray(data.countries) ? data.countries : [];

  // 1. Category: Beach / Beaches
  if (query === 'beach' || query === 'beaches') {
    return {
      heading: 'Beach Recommendations',
      subtitle: `Showing ${beaches.length} coastal escapes`,
      items: beaches.map((item) => ({
        name: item.name,
        imageUrl: item.imageUrl,
        description: item.description,
        category: 'Beach'
      }))
    };
  }

  // 2. Category: Temple / Temples
  if (query === 'temple' || query === 'temples') {
    return {
      heading: 'Temple Recommendations',
      subtitle: `Showing ${temples.length} sacred heritage landmarks`,
      items: temples.map((item) => ({
        name: item.name,
        imageUrl: item.imageUrl,
        description: item.description,
        category: 'Temple'
      }))
    };
  }

  // 3. Category: Country / Countries (must return at least two distinct countries)
  if (query === 'country' || query === 'countries') {
    return {
      heading: 'Country Recommendations',
      subtitle: `Showing ${countries.length} featured countries around the world`,
      items: countries.map((country) => ({
        name: country.name,
        imageUrl: country.imageUrl,
        description: country.description,
        category: 'Country',
        timeZone: country.timeZone,
        highlights: Array.isArray(country.cities)
          ? country.cities.map((c) => c.name.split(',')[0]).join(' • ')
          : ''
      }))
    };
  }

  // 4. Specific Country Match -> return that country's tourist cities/attractions
  const matchedCountries = countries.filter((country) =>
    country.name.toLowerCase().includes(query)
  );
  if (matchedCountries.length > 0) {
    const cityItems = [];
    matchedCountries.forEach((country) => {
      const cities = Array.isArray(country.cities) ? country.cities : [];
      cities.forEach((city) => {
        cityItems.push({
          name: city.name,
          imageUrl: city.imageUrl,
          description: city.description,
          category: country.name,
          timeZone: city.timeZone || country.timeZone
        });
      });
    });

    const countryNames = matchedCountries.map((c) => c.name).join(', ');
    return {
      heading: `Destinations in ${countryNames}`,
      subtitle: `Showing ${cityItems.length} curated highlights`,
      items: cityItems
    };
  }

  // 5. Fallback partial search across cities, beaches, and temples
  const fallbackItems = [];

  countries.forEach((country) => {
    (country.cities || []).forEach((city) => {
      if (
        city.name.toLowerCase().includes(query) ||
        city.description.toLowerCase().includes(query)
      ) {
        fallbackItems.push({
          name: city.name,
          imageUrl: city.imageUrl,
          description: city.description,
          category: country.name,
          timeZone: city.timeZone || country.timeZone
        });
      }
    });
  });

  beaches.forEach((beach) => {
    if (
      beach.name.toLowerCase().includes(query) ||
      beach.description.toLowerCase().includes(query)
    ) {
      fallbackItems.push({
        name: beach.name,
        imageUrl: beach.imageUrl,
        description: beach.description,
        category: 'Beach'
      });
    }
  });

  temples.forEach((temple) => {
    if (
      temple.name.toLowerCase().includes(query) ||
      temple.description.toLowerCase().includes(query)
    ) {
      fallbackItems.push({
        name: temple.name,
        imageUrl: temple.imageUrl,
        description: temple.description,
        category: 'Temple'
      });
    }
  });

  return {
    heading: `Search Results for "${query}"`,
    subtitle: `Showing ${fallbackItems.length} matching destination(s)`,
    items: fallbackItems
  };
}

function renderRecommendationCards(container, items) {
  container.innerHTML = '';

  items.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'recommendation-card';

    const imgWrap = document.createElement('div');
    imgWrap.className = 'card-image-wrap';

    const img = document.createElement('img');
    img.src = item.imageUrl;
    img.alt = item.name;
    img.loading = 'lazy';

    const badge = document.createElement('span');
    badge.className = 'card-badge';
    badge.textContent = item.category;

    imgWrap.appendChild(img);
    imgWrap.appendChild(badge);

    const body = document.createElement('div');
    body.className = 'card-body';

    const title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = item.name;
    body.appendChild(title);

    const metaParts = [];
    if (item.highlights) {
      metaParts.push(`Top cities: ${item.highlights}`);
    }
    const localTime = formatLocalTime(item.timeZone);
    if (localTime) {
      metaParts.push(`Local time: ${localTime}`);
    }
    if (metaParts.length > 0) {
      const meta = document.createElement('p');
      meta.className = 'card-meta';
      meta.textContent = metaParts.join(' | ');
      body.appendChild(meta);
    }

    const desc = document.createElement('p');
    desc.className = 'card-description';
    desc.textContent = item.description;
    body.appendChild(desc);

    card.appendChild(imgWrap);
    card.appendChild(body);
    container.appendChild(card);
  });
}

function formatLocalTime(timeZone) {
  if (!timeZone) {
    return '';
  }
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(new Date());
  } catch {
    return '';
  }
}

function clearRecommendations(searchInput) {
  const resultsContainer = document.getElementById('recommendationResults');
  const resultsHeader = document.getElementById('resultsHeader');

  searchInput.value = '';
  if (resultsContainer) {
    resultsContainer.innerHTML = '';
  }
  if (resultsHeader) {
    resultsHeader.classList.add('hidden');
  }

  showStatusMessage(
    'Ready to Plan Your Next Trip?',
    'Enter a category like "beach", "temple", or "country"—or search for a specific country such as "Japan", "Australia", or "Brazil".',
    false
  );
  searchInput.focus();
}

function showStatusMessage(titleText, bodyText, isError) {
  const statusEl = document.getElementById('statusMessage');
  if (!statusEl) {
    return;
  }

  statusEl.innerHTML = '';
  const heading = document.createElement('h3');
  heading.textContent = titleText;
  const paragraph = document.createElement('p');
  paragraph.textContent = bodyText;

  statusEl.appendChild(heading);
  statusEl.appendChild(paragraph);
  statusEl.classList.toggle('status-error', Boolean(isError));
  statusEl.classList.remove('hidden');
}

function hideStatusMessage() {
  const statusEl = document.getElementById('statusMessage');
  if (statusEl) {
    statusEl.classList.add('hidden');
  }
}

/* ==========================================================================
   Contact Us Form Validation & mailto: Handler
   ========================================================================== */

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) {
    return;
  }

  const nameInput = document.getElementById('contactName');
  const emailInput = document.getElementById('contactEmail');
  const messageInput = document.getElementById('contactMessage');

  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const messageError = document.getElementById('messageError');
  const feedbackEl = document.getElementById('contactFeedback');

  const clearFieldError = (input, errorEl) => {
    input.classList.remove('input-invalid');
    if (errorEl) {
      errorEl.textContent = '';
    }
  };

  nameInput.addEventListener('input', () => clearFieldError(nameInput, nameError));
  emailInput.addEventListener('input', () => clearFieldError(emailInput, emailError));
  messageInput.addEventListener('input', () => clearFieldError(messageInput, messageError));

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const messageVal = messageInput.value.trim();

    let isValid = true;

    clearFieldError(nameInput, nameError);
    clearFieldError(emailInput, emailError);
    clearFieldError(messageInput, messageError);

    if (!nameVal) {
      nameInput.classList.add('input-invalid');
      nameError.textContent = 'Please enter your name.';
      isValid = false;
    }

    if (!emailVal) {
      emailInput.classList.add('input-invalid');
      emailError.textContent = 'Please enter your email address.';
      isValid = false;
    } else if (!isValidEmail(emailVal)) {
      emailInput.classList.add('input-invalid');
      emailError.textContent = 'Please enter a valid email address (e.g. name@example.com).';
      isValid = false;
    }

    if (!messageVal) {
      messageInput.classList.add('input-invalid');
      messageError.textContent = 'Please enter your message.';
      isValid = false;
    }

    if (!isValid) {
      feedbackEl.className = 'form-feedback feedback-error';
      feedbackEl.textContent = 'Please fix the highlighted fields before continuing.';
      feedbackEl.classList.remove('hidden');
      return;
    }

    const recipient = (form.dataset.recipient || DEFAULT_CONTACT_RECIPIENT).trim();
    const subject = `TravelBloom Inquiry from ${nameVal}`;
    const body = `Name: ${nameVal}\nEmail: ${emailVal}\n\nMessage:\n${messageVal}`;
    const mailtoUrl = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    // Build honest feedback without falsely claiming the message was sent over a server
    feedbackEl.className = 'form-feedback feedback-info';
    feedbackEl.innerHTML = '';

    const noticeText = document.createElement('span');
    noticeText.textContent =
      'Validation passed. Your default email application is being opened with a pre-filled draft to ' +
      `${recipient}. Please review and click Send in your email client. `;

    const fallbackLink = document.createElement('a');
    fallbackLink.href = mailtoUrl;
    fallbackLink.textContent = 'Open email draft manually';

    feedbackEl.appendChild(noticeText);
    feedbackEl.appendChild(fallbackLink);
    feedbackEl.classList.remove('hidden');

    window.location.href = mailtoUrl;
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

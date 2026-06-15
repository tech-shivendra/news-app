const CACHE_KEY = 'news_cache';
const API_KEY = '2a4cdc1a0a13497fb535fb6d1790d884';

const searchInput = document.getElementById('search-input');
const categoryBtns = document.querySelectorAll('.category-btn');
const newsGrid = document.getElementById('news-grid');

const loadingState = document.getElementById('loading-state');
const errorState = document.getElementById('error-state');
const emptyState = document.getElementById('empty-state');
const errorMsgText = document.getElementById('error-message-text');
const retryBtn = document.getElementById('retry-btn');

let currentCategory = 'general';
let currentQuery = '';

function init() {
  loadCachedOrFetch();
}

retryBtn.addEventListener('click', () => fetchNews());

categoryBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    categoryBtns.forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    currentCategory = e.target.dataset.category;
    currentQuery = '';
    searchInput.value = '';
    fetchNews();
  });
});

let debounceTimer;
searchInput.addEventListener('input', (e) => {
  clearTimeout(debounceTimer);
  currentQuery = e.target.value.trim();

  if (currentQuery.length === 0) {
    debounceTimer = setTimeout(() => {
      fetchNews();
    }, 500);
    return;
  }

  categoryBtns.forEach(b => b.classList.remove('active'));

  debounceTimer = setTimeout(() => {
    fetchNews();
  }, 500);
});

function showState(state) {
  loadingState.classList.add('hidden');
  errorState.classList.add('hidden');
  emptyState.classList.add('hidden');
  newsGrid.classList.add('hidden');

  switch (state) {
    case 'loading':
      loadingState.classList.remove('hidden');
      break;
    case 'error':
      errorState.classList.remove('hidden');
      break;
    case 'empty':
      emptyState.classList.remove('hidden');
      break;
    case 'content':
      newsGrid.classList.remove('hidden');
      break;
  }
}

function loadCachedOrFetch() {
  let cached = null;
  try {
    cached = localStorage.getItem(CACHE_KEY);
  } catch (e) {
    console.warn('localStorage is not available:', e);
  }

  if (cached) {
    try {
      const data = JSON.parse(cached);
      renderArticles(data.articles);
      fetchNews(true);
    } catch (e) {
      fetchNews();
    }
  } else {
    fetchNews();
  }
}

async function fetchNews(isBackground = false) {
  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    errorMsgText.textContent = "Please add your NewsAPI Key in app.js";
    showState('error');
    return;
  }

  if (!isBackground) showState('loading');

  let url = '';
  if (currentQuery) {
    url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(currentQuery)}&apiKey=${API_KEY}`;
  } else {
    url = `https://newsapi.org/v2/top-headlines?country=us&category=${currentCategory}&apiKey=${API_KEY}`;
  }

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `API Error: ${response.status}`);
    }

    if (data.articles && data.articles.length > 0) {
      const validArticles = data.articles.filter(article => article.title !== '[Removed]');
      
      if (validArticles.length === 0) {
        showState('empty');
      } else {
        renderArticles(validArticles);
        if (!currentQuery) {
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ articles: validArticles }));
          } catch (e) {
            console.warn('Could not save to localStorage:', e);
          }
        }
      }
    } else {
      showState('empty');
    }

  } catch (error) {
    console.error('Fetch error:', error);
    if (!isBackground) {
      errorMsgText.textContent = error.message;
      showState('error');
    }
  }
}

function formatDate(dateString) {
  if (!dateString) return '';
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
}

function renderArticles(articles) {
  newsGrid.innerHTML = '';
  
  articles.forEach(article => {
    if (!article.url || !article.title) return;

    const fallbackImg = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=800';
    const imgSrc = article.urlToImage || fallbackImg;
    
    const card = document.createElement('article');
    card.className = 'article-card';
    
    card.innerHTML = `
      <div class="article-img-container">
        <img src="${imgSrc}" alt="${article.title}" class="article-img" onerror="this.src='${fallbackImg}'">
      </div>
      <div class="article-content">
        <div class="article-meta">
          <span class="article-source">${article.source.name || 'Unknown Source'}</span>
          <span class="article-date">${formatDate(article.publishedAt)}</span>
        </div>
        <h3 class="article-title">${article.title}</h3>
        <p class="article-desc">${article.description || ''}</p>
        <a href="${article.url}" target="_blank" rel="noopener noreferrer" class="article-link">
          Read more
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </a>
      </div>
    `;
    
    newsGrid.appendChild(card);
  });
  
  showState('content');
}

init();

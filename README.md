# Globe News

A beautiful, responsive news application that fetches real-time articles using NewsAPI.

## Features
- **Top Headlines Feed**: Default feed pulls the top stories immediately on load.
- **Category Filter**: Browse different categories like Technology, Business, and Sports.
- **Search**: Fully debounced search bar to find articles by keyword.
- **Responsive Design**: Premium UI that scales perfectly across mobile, tablet, and desktop.
- **Caching**: Last successful fetch is cached in `localStorage` for instant loads on subsequent visits.

## Quick Start

1. Clone the repository.
2. Replace `API_KEY` in `app.js` with your [NewsAPI key](https://newsapi.org/).
3. Open `index.html` in your browser. (Since this is Vanilla HTML/JS, no build tools or package managers are required!).

## Architecture
- **Vanilla HTML5 & CSS3**: Pure CSS grid and variables for high-performance styling.
- **Vanilla JavaScript**: Modern `async/await` fetch logic, DOM manipulation, and debouncing.

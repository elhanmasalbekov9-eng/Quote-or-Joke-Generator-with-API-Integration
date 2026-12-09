document.addEventListener('DOMContentLoaded', () => {
  const quoteEl = document.getElementById('quote');
  const quoteBox = document.getElementById('quote-box');
  const authorEl = document.getElementById('author');
  const newQuoteBtn = document.getElementById('new-quote-btn');
  const tweetBtn = document.getElementById('tweet-btn');
  const diceIcon = document.getElementById('dice-icon');
  const toastEl = document.getElementById('toast');

  // Элементы избранного
  const favBtn = document.getElementById('fav-btn');
  const starIcon = document.getElementById('star-icon');
  const favCountEl = document.getElementById('fav-count');
  const openFavsBtn = document.getElementById('open-favs-btn');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const favModal = document.getElementById('fav-modal');
  const favListEl = document.getElementById('fav-list');

  const BASE_API = ['https://', 'dummyjson', '.com/quotes'].join('');
  let favorites = JSON.parse(localStorage.getItem('savedQuotes')) || [];

  // Показ всплывающего уведомления
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    setTimeout(() => toastEl.classList.remove('show'), 2000);
  }

  // Проверка, в избранном ли текущая цитата
  function updateStarState() {
    const currentText = quoteEl.textContent.trim();
    const isSaved = favorites.some(item => item.quote === currentText);
    if (isSaved) {
      starIcon.classList.add('star-active');
    } else {
      starIcon.classList.remove('star-active');
    }
    favCountEl.textContent = favorites.length;
  }

  // 1. Случайная цитата (по клику на кубик)
  async function getNewQuote() {
    diceIcon.classList.add('spin');
    quoteEl.style.opacity = '0.4';
    authorEl.style.opacity = '0.4';

    try {
      const res = await fetch(`${BASE_API}/random`);
      const data = await res.json();
      quoteEl.textContent = data.quote;
      authorEl.textContent = data.author;
      updateStarState();
    } catch (err) {
      showToast('Network error');
    } finally {
      quoteEl.style.opacity = '1';
      authorEl.style.opacity = '1';
      setTimeout(() => diceIcon.classList.remove('spin'), 400);
    }
  }

  // 2. Другая цитата ЭТОГО ЖЕ автора (по клику на имя автора)
  async function getQuoteBySameAuthor() {
    const currentAuthor = authorEl.textContent.trim();
    const currentQuote = quoteEl.textContent.trim();

    quoteEl.style.opacity = '0.4';

    try {
      // Загружаем список цитат из API и фильтруем по текущему автору
      const res = await fetch(`${BASE_API}?limit=0`);
      const data = await res.json();
      const authorQuotes = data.quotes.filter(
        q => q.author.toLowerCase() === currentAuthor.toLowerCase()
      );

      if (authorQuotes.length > 1) {
        // Исключаем текущую цитату, чтобы точно выпала новая
        const otherQuotes = authorQuotes.filter(q => q.quote !== currentQuote);
        const randomPick = otherQuotes[Math.floor(Math.random() * otherQuotes.length)];
        quoteEl.textContent = randomPick.quote;
        updateStarState();
      } else {
        showToast(`No other quotes by ${currentAuthor}`);
      }
    } catch (err) {
      showToast('Failed to load author quotes');
    } finally {
      quoteEl.style.opacity = '1';
    }
  }

  // 3. Копирование при клике на окошко цитаты
  quoteBox.addEventListener('click', () => {
    const textToCopy = `"${quoteEl.textContent.trim()}" — ${authorEl.textContent.trim()}`;
    navigator.clipboard.writeText(textToCopy).then(() => {
      showToast('Quote copied!');
    });
  });

  // 4. Добавление / удаление из избранного
  favBtn.addEventListener('click', () => {
    const currentQuote = quoteEl.textContent.trim();
    const currentAuthor = authorEl.textContent.trim();
    const existingIndex = favorites.findIndex(item => item.quote === currentQuote);

    if (existingIndex === -1) {
      favorites.push({ quote: currentQuote, author: currentAuthor });
      showToast('Added to favorites');
    } else {
      favorites.splice(existingIndex, 1);
      showToast('Removed from favorites');
    }

    localStorage.setItem('savedQuotes', JSON.stringify(favorites));
    updateStarState();
  });

  // Отрисовка списка избранного в модальном окне
  function renderFavorites() {
    favListEl.innerHTML = '';
    if (favorites.length === 0) {
      favListEl.innerHTML = '<p class="empty-msg">No saved quotes yet.</p>';
      return;
    }

    favorites.forEach((item, index) => {
      const div = document.createElement('div');
      div.className = 'fav-item';
      div.innerHTML = `
        <div>
          <p class="fav-item-text">"${item.quote}"</p>
          <p class="fav-item-author">— ${item.author}</p>
        </div>
        <button type="button" class="icon-btn" data-index="${index}" title="Delete">🗑</button>
      `;
      favListEl.appendChild(div);
    });

    // Удаление из списка внутри окна
    favListEl.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = e.currentTarget.getAttribute('data-index');
        favorites.splice(idx, 1);
        localStorage.setItem('savedQuotes', JSON.stringify(favorites));
        renderFavorites();
        updateStarState();
      });
    });
  }

  openFavsBtn.addEventListener('click', () => {
    renderFavorites();
    favModal.classList.add('open');
  });

  closeModalBtn.addEventListener('click', () => favModal.classList.remove('open'));
  favModal.addEventListener('click', (e) => {
    if (e.target === favModal) favModal.classList.remove('open');
  });

  // Основные слушатели
  newQuoteBtn.addEventListener('click', getNewQuote);
  authorEl.addEventListener('click', getQuoteBySameAuthor);

  tweetBtn.addEventListener('click', () => {
    const text = `"${quoteEl.textContent.trim()}" — ${authorEl.textContent.trim()}`;
    const url = ['https://', 'twitter', '.com/intent/tweet?text='].join('') + encodeURIComponent(text);
    window.open(url, '_blank');
  });

  // Инициализация счетчика избранного при загрузке
  updateStarState();
});

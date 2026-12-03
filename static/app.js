const cards = [...document.querySelectorAll('[data-day]')];
const byDay = new Map(cards.map((card) => [card.dataset.day, card]));
const dialog = document.querySelector('#movie-dialog');
const details = document.querySelector('#movie-details');
const movieError = document.querySelector('#movie-error');
const exportWatched = document.querySelector('[data-export-watched]');
const storagePrefix = 'cineadviento:calendar:v1:';
const temporaryValues = new Map();
let calendarDate;

function read(key) {
  if (temporaryValues.has(key)) return temporaryValues.get(key);
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    temporaryValues.delete(key);
  } catch {
    temporaryValues.set(key, value);
  }
}

function progressKeys(card) {
  const movie = [calendarDate.getFullYear(), card.dataset.day, card.dataset.title].join(':');
  return {
    poster: `${storagePrefix}poster:${movie}`,
    watched: `${storagePrefix}watched:${movie}`,
    rating: `${storagePrefix}rating:${movie}`,
  };
}

function isAvailable(card) {
  return calendarDate.getMonth() === 11 && Number(card.dataset.day) <= calendarDate.getDate();
}

function isWatched(card) {
  return read(progressKeys(card).watched) === 'true';
}

function ratingFor(card) {
  const rating = read(progressKeys(card).rating);
  return /^(?:[1-5]|[0-4]\.5)$/.test(rating ?? '') ? rating : '';
}

function renderCard(card) {
  const available = isAvailable(card);
  const revealed = available && read(progressKeys(card).poster) === 'poster';
  const button = card.querySelector('[data-open]');
  const poster = card.querySelector('[data-poster-face]');
  const image = poster.querySelector('img');
  const label = available ? `Abrir día ${card.dataset.day}` : `Día ${card.dataset.day}, cerrado`;
  button.disabled = !available;
  button.setAttribute('aria-label', revealed ? `Ver detalles de ${card.dataset.title}` : label);
  card.querySelector('[data-door]').hidden = revealed;
  card.querySelector('[data-door-state]').textContent = available ? 'Abrir' : 'Cerrado';
  poster.hidden = !revealed;
  card.querySelector('[data-card-actions]').hidden = !revealed;
  if (revealed && !image.hasAttribute('src')) image.src = image.dataset.src;
  if (!revealed) image.removeAttribute('src');

  const watched = isWatched(card);
  const watchButton = card.querySelector('[data-watch]');
  watchButton.textContent = watched ? '✓ Vista' : 'Marcar como vista';
  watchButton.setAttribute('aria-pressed', String(watched));
}

function renderProgress() {
  const card = byDay.get(details.firstElementChild?.dataset.detailsDay);
  if (card) {
    const watched = isWatched(card);
    details.querySelector('[data-watch]').textContent = watched ? 'Marcar como no vista' : 'Marcar como vista';
    details.querySelector('[data-rating-field]').hidden = !watched;
    details.querySelector('[data-rating]').value = ratingFor(card);
  }
  exportWatched.disabled = !cards.some(isWatched);
}

function refreshCalendar() {
  const now = new Date();
  if (now.toDateString() === calendarDate?.toDateString()) return;
  calendarDate = now;
  document.querySelectorAll('[data-calendar-year]').forEach((label) => {
    label.textContent = now.getFullYear();
  });
  const openCard = byDay.get(details.firstElementChild?.dataset.detailsDay);
  if (openCard && !isAvailable(openCard)) dialog.close();
  cards.forEach(renderCard);
  renderProgress();
}

function cardFor(element) {
  const day = element.closest('[data-day]')?.dataset.day
    ?? element.closest('[data-details-day]')?.dataset.detailsDay;
  return byDay.get(day);
}

document.addEventListener('htmx:beforeRequest', (event) => {
  const button = event.detail.elt;
  if (!button.matches('[data-open]')) return;
  refreshCalendar();
  const card = cardFor(button);
  if (!isAvailable(card)) {
    event.preventDefault();
    return;
  }
  movieError.hidden = true;
  if (card.classList.contains('opening')) {
    event.preventDefault();
    return;
  }
  if (read(progressKeys(card).poster) !== 'poster') {
    event.preventDefault();
    write(progressKeys(card).poster, 'poster');
    const door = card.querySelector('[data-door]');
    const poster = card.querySelector('[data-poster-face]');
    poster.querySelector('img').src = poster.querySelector('img').dataset.src;
    poster.hidden = false;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      renderCard(card);
      return;
    }

    card.classList.add('opening');
    const finish = () => {
      if (!card.classList.contains('opening')) return;
      card.classList.remove('opening');
      renderCard(card);
    };
    door.addEventListener('animationend', finish, { once: true });
    window.setTimeout(finish, 800);
  }
});

document.addEventListener('htmx:afterSwap', (event) => {
  if (event.detail.target !== details) return;
  const card = byDay.get(details.firstElementChild?.dataset.detailsDay);
  refreshCalendar();
  if (!card || !isAvailable(card)) {
    details.replaceChildren();
    return;
  }
  renderProgress();
  if (!dialog.open) dialog.showModal();
});

function showRequestError(event) {
  if (event.detail.target === details) movieError.hidden = false;
}
document.addEventListener('htmx:responseError', showRequestError);
document.addEventListener('htmx:sendError', showRequestError);
dialog.addEventListener('close', () => details.replaceChildren());

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-watch], [data-hide]');
  if (!button) return;
  refreshCalendar();
  const card = cardFor(button);
  if (!card || !isAvailable(card)) return;

  const keys = progressKeys(card);
  if (button.matches('[data-hide]')) {
    write(keys.poster, 'door');
    renderCard(card);
    card.querySelector('[data-open]').focus();
  } else {
    write(keys.watched, isWatched(card) ? null : 'true');
    renderCard(card);
    renderProgress();
  }
});

details.addEventListener('change', (event) => {
  if (!event.target.matches('[data-rating]')) return;
  const card = cardFor(event.target);
  if (!card || !isWatched(card)) return;
  write(progressKeys(card).rating, event.target.value || null);
});

function csvCell(value) {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

exportWatched.addEventListener('click', () => {
  refreshCalendar();
  const watched = cards.filter(isWatched);
  if (watched.length === 0) return;
  const rows = [['Title', 'Year', 'Rating']];
  for (const card of watched) {
    rows.push([card.dataset.film, card.dataset.releaseYear, ratingFor(card)]);
  }
  const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `cineadviento-${calendarDate.getFullYear()}-letterboxd-vistas.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
});

window.addEventListener('storage', (event) => {
  if (event.key !== null && !event.key.startsWith(storagePrefix)) return;
  cards.forEach(renderCard);
  renderProgress();
});

window.addEventListener('focus', refreshCalendar);
window.setInterval(refreshCalendar, 30_000);
refreshCalendar();

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const snow = document.querySelector('.snow');
  for (let i = 0; i < 48; i++) {
    const flake = document.createElement('span');
    flake.style.setProperty('--left', `${Math.random() * 100}%`);
    flake.style.setProperty('--size', `${2 + Math.random() * 5}px`);
    flake.style.setProperty('--duration', `${9 + Math.random() * 10}s`);
    flake.style.setProperty('--delay', `${-Math.random() * 14}s`);
    flake.style.setProperty('--drift', `${(Math.random() - 0.5) * 130}px`);
    flake.style.setProperty('--opacity', `${0.32 + Math.random() * 0.51}`);
    snow.append(flake);
  }
}

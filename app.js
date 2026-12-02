const calendar = document.querySelector('#calendar-grid');
const dialog = document.querySelector('#door-dialog');
const dialogDate = document.querySelector('#dialog-date');
const dialogTitle = document.querySelector('#dialog-title');
const dialogCopy = document.querySelector('#dialog-copy');
const progressBar = document.querySelector('#progress-bar');
const progressLabel = document.querySelector('#progress-label');
const puzzleStatus = document.querySelector('#puzzle-status');
const replayButton = document.querySelector('#replay-puzzle');
const finalIssueButton = document.querySelector('#final-issue');
const elfScene = document.querySelector('#elf-scene');
let elfTimer;
let gifts = [];
let finaleShown = false;
let renderedDay = -1;
// Each day has a unique, deliberately shuffled piece of the 6 × 4 image.
const pieces = [17, 4, 22, 13, 1, 14, 7, 20, 3, 12, 23, 6, 16, 0, 11, 19, 5, 21, 8, 15, 2, 18, 10, 9];

const calendarYear = 2026;
const dayNames = ['søn', 'man', 'tir', 'ons', 'tor', 'fre', 'lør'];
function norwegianDay() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Oslo', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
  const date = Object.fromEntries(parts.map(part => [part.type, Number(part.value)]));
  if (date.year < calendarYear || (date.year === calendarYear && date.month < 12)) return 0;
  if (date.year > calendarYear) return 24;
  return Math.min(date.day, 24);
}

function weekday(day) {
  return dayNames[new Date(calendarYear, 11, day).getDay()];
}

function render() {
  const day = norwegianDay();
  renderedDay = day;
  clearTimeout(elfTimer);
  elfScene.classList.remove('celebrate');
  finalIssueButton.hidden = true;
  calendar.classList.remove('puzzle-complete');
  calendar.replaceChildren();
  gifts.forEach((gift) => {
    const isOpen = gift.day <= day && (gift.status === 'In progress' || gift.closed);
    const isToday = gift.day === day;
    const door = document.createElement('button');
    door.type = 'button';
    door.className = `door ${isOpen ? 'open' : 'locked'} ${isToday ? 'today' : ''}`;
    if (isOpen && gift.closed) {
      const piece = pieces[gift.day - 1];
      door.classList.add('revealed');
      door.style.setProperty('--piece-x', `${(piece % 6) * 20}%`);
      door.style.setProperty('--piece-y', `${Math.floor(piece / 6) * 100 / 3}%`);
      door.dataset.piece = piece;
    }
    door.disabled = !isOpen;
    door.setAttribute('aria-label', isOpen ? `Åpne luke ${gift.day}${gift.closed ? ', saken er lukket' : ''}` : `Luke ${gift.day} er ikke tilgjengelig ennå`);
    door.innerHTML = `<span class="door-day">${weekday(gift.day)}</span><span class="door-number">${gift.day}</span><span class="door-icon" aria-hidden="true">${isOpen ? '↗' : '⌁'}</span>`;
    if (isOpen) door.addEventListener('click', () => openDoor(gift));
    calendar.append(door);
  });
  const count = gifts.filter(gift => gift.day <= day && gift.closed).length;
  const text = `${count} av 24 luker er åpnet`;
  progressBar.style.width = `${(count / 24) * 100}%`;
  progressLabel.textContent = text;
  progressBar.parentElement.setAttribute('aria-label', text);
  puzzleStatus.textContent = count === 24 ? 'Alle bildebiter er funnet! ✨' : `${count} av 24 bildebiter funnet.`;
  replayButton.hidden = count !== 24;
}

function openDoor(gift) {
  dialogDate.textContent = `${gift.day}. desember`;
  dialogTitle.textContent = gift.closed ? 'Denne saken er lukket!' : 'Dagens kalendergave er klar';
  dialogCopy.textContent = `Dagens kalendergave ligger i en GitHub-sak. Åpne den, les hilsenen og lukk saken når den er mottatt.`;
  document.querySelector('#issue-link').href = gift.issueUrl;
  if (gift.day === 24 && gift.closed) {
    if (calendar.classList.contains('puzzle-complete')) render();
    assemblePuzzle(true);
  } else {
    dialog.showModal();
  }
}

document.querySelector('#dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
replayButton.addEventListener('click', () => { render(); assemblePuzzle(true); });
finalIssueButton.addEventListener('click', () => {
  dialogDate.textContent = '24. desember';
  dialogTitle.textContent = 'Julaftens kalendergave';
  document.querySelector('#issue-link').href = gifts[23].issueUrl;
  dialog.showModal();
});

function assemblePuzzle(showIssue = false) {
  clearTimeout(elfTimer);
  elfScene.classList.remove('celebrate');
  const doors = [...calendar.querySelectorAll('.door')];
  if (showIssue === true) {
    doors.forEach((door, index) => {
      const piece = pieces[index];
      door.classList.add('revealed');
      door.style.setProperty('--piece-x', `${(piece % 6) * 20}%`);
      door.style.setProperty('--piece-y', `${Math.floor(piece / 6) * 100 / 3}%`);
      door.dataset.piece = piece;
    });
    replayButton.hidden = false;
  } else if (doors.some(door => !door.classList.contains('revealed'))) return;
  const starts = new Map(doors.map(door => [door, door.getBoundingClientRect()]));
  doors.sort((a, b) => Number(a.dataset.piece) - Number(b.dataset.piece));
  doors.forEach(door => calendar.append(door));
  calendar.classList.add('puzzle-complete');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  doors.forEach((door, index) => {
    const end = door.getBoundingClientRect();
    const start = starts.get(door);
    if (!reduced && door.animate) {
      const dx = start.left - end.left;
      const dy = start.top - end.top;
      const spin = index % 2 ? 18 : -18;
      door.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(1) rotate(0deg)` },
        { transform: `translate(${dx * .65}px, ${dy * .65 - 70}px) scale(.85) rotate(${spin}deg)`, offset: .4 },
        { transform: `translate(0, 0) scale(1) rotate(0deg)` }
      ], { duration: 2200, delay: index * 22, easing: 'ease-in-out' });
    }
  });
  puzzleStatus.textContent = 'God jul, Anne! Alle bitene har funnet veien hjem. 🎄';
  elfTimer = setTimeout(() => {
    elfScene.classList.add('celebrate');
  }, reduced ? 0 : 2800);
  if (showIssue === true) finalIssueButton.hidden = false;
}
async function refreshCalendar() {
  try {
    const response = await fetch(`kalenderstatus.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error('Status utilgjengelig');
    const data = await response.json();
    if (!Array.isArray(data.gifts) || data.gifts.length !== 24) throw new Error('Ufullstendig kalender');
    const wasFinalClosed = gifts[23]?.closed;
    const unchanged = JSON.stringify(gifts) === JSON.stringify(data.gifts);
    gifts = data.gifts;
    if (!unchanged || !calendar.childElementCount || renderedDay !== norwegianDay()) render();
    if (norwegianDay() === 24 && gifts[23].closed && !finaleShown && !wasFinalClosed) {
      finaleShown = true;
      assemblePuzzle(true);
    }
  } catch {
    progressLabel.textContent = 'Kunne ikke hente kalenderen. Prøv å oppdatere siden.';
  }
}
refreshCalendar();
window.addEventListener('focus', refreshCalendar);
setInterval(refreshCalendar, 60000);

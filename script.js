const ghostSize = 240;
const game = document.getElementById("game");
const scoreDisplay = document.getElementById("score");
const message = document.getElementById("message");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");

let ghosts = [];
let currentHighlighted = [];
let canClick = false;
let score = 0;
let round = 1;
const maxRounds = 10; // увеличили до 10 раундов

// Все возможные слова
const allWords = [
  "комАндировка","сЕльдЕрей","трОллейбус","зЕлЁный","прИмер",
  "кОнтинент","телеграММа","сАлат","дОщатый","трИбуна",
  "экскАватор","коРРеспондент","прИрода","пЕдаль","штукАтур",
  "зАглавие","прИгодиться","кОлоССальный","прИчина","бАгряный"
];

let currentWords = []; // слова на привидениях текущего раунда

// Встроенные короткие звуки (Base64)
const correctSound = new Audio("data:audio/mp3;base64,//UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=");
const wrongSound   = new Audio("data:audio/mp3;base64,//UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=");
const booSound = new Audio("https://files.catbox.moe/cxxq5h.mp3");

// Проверка пересечения привидений
function isOverlapping(newGhost, others) {
  let newRect = newGhost.getBoundingClientRect();
  return others.some(g => {
    let rect = g.getBoundingClientRect();
    return !(
      newRect.right < rect.left ||
      newRect.left > rect.right ||
      newRect.bottom < rect.top ||
      newRect.top > rect.bottom
    );
  });
}

function createGhosts(num = 8) {
  game.innerHTML = "";
  ghosts = [];

  // Выбираем случайные слова для текущего раунда
  currentWords = [];
  let wordsCopy = [...allWords];
  for (let i = 0; i < num; i++) {
    let idx = Math.floor(Math.random() * wordsCopy.length);
    currentWords.push(wordsCopy[idx]);
    wordsCopy.splice(idx, 1);
  }

  // РОВНАЯ СЕТКА: 4×2 = 8
  const cols = 4;
  const rows = 2;

  const cellW = game.clientWidth / cols;
  const cellH = game.clientHeight / rows;

  // центрируем в ячейке и не даём вылезать за края
  const padX = Math.max(6, (cellW - ghostSize) / 2);
  const padY = Math.max(6, (cellH - ghostSize) / 2);

  // небольшой «живой» разброс
  const jitterX = Math.max(0, Math.min(20, padX - 4));
  const jitterY = Math.max(0, Math.min(20, padY - 4));

  for (let i = 0; i < num; i++) {
    let ghost = document.createElement("div");
    ghost.classList.add("ghost");
    ghost.textContent = currentWords[i];

    const r = Math.floor(i / cols);
    const c = i % cols;

    ghost.style.left =
      (c * cellW + padX + (Math.random() * 2 - 1) * jitterX) + "px";
    const shiftUp = 25; // подними на 15–40 по вкусу
const rawTop = r * cellH + padY + (Math.random() * 2 - 1) * jitterY;
ghost.style.top = Math.max(0, rawTop - shiftUp) + "px";

    game.appendChild(ghost);
    ghosts.push(ghost);

    ghost.addEventListener("click", () => {
      if (!canClick) return;

      booSound.currentTime = 0;
      booSound.play();

      if (currentHighlighted.includes(ghost)) {
        ghost.style.filter = "drop-shadow(0 0 15px #00ff00)";
        score++;
        scoreDisplay.textContent = "Очки: " + score;
        showFeedback(ghost, "+1", "#00ff00");
        correctSound.currentTime = 0;
        correctSound.play();
        currentHighlighted = currentHighlighted.filter(g => g !== ghost);
      } else {
        ghost.style.filter = "drop-shadow(0 0 15px #ff0000)";
        score--;
        scoreDisplay.textContent = "Очки: " + score;
        showFeedback(ghost, "-1", "#ff0000");
        wrongSound.currentTime = 0;
        wrongSound.play();
      }

      setTimeout(() => {
        ghost.style.filter = "none";
      }, 1000);
    });
  }
}


function showFeedback(ghost, text, color) {
  let fb = document.createElement("div");
  fb.classList.add("feedback");
  fb.style.left = ghost.offsetLeft + "px";
  fb.style.top = ghost.offsetTop + "px";
  fb.style.color = color;
  fb.textContent = text;
  game.appendChild(fb);
  setTimeout(() => fb.remove(), 1000);
}

function highlightGhosts() {
  currentHighlighted = [];
  let count = Math.min(round, ghosts.length); 
  while (currentHighlighted.length < count) {
    let randomGhost = ghosts[Math.floor(Math.random() * ghosts.length)];
    if (!currentHighlighted.includes(randomGhost)) currentHighlighted.push(randomGhost);
  }

  currentHighlighted.forEach(g => g.classList.add("highlight"));

  setTimeout(() => {
    currentHighlighted.forEach(g => g.classList.remove("highlight"));
    message.textContent = "Найди снеговиков!";
    canClick = true;
  }, 1500); // подсветка 1.5 сек
}

function startRound() {
  if (round > maxRounds) { endGame(); return; }
  canClick = false;
  message.textContent = "Запомни снеговиков!";
  createGhosts(8);
  
  setTimeout(highlightGhosts, 1500);

  setTimeout(() => {
    canClick = false;
    round++;
    if (round <= maxRounds) {
      message.textContent = "Следующий раунд";
      setTimeout(startRound, 1000); // пауза перед следующим раундом
    } else endGame();
  }, 8000); // общий раунд 8 сек
}

function startGame() {
  score = 0;
  round = 1;
  scoreDisplay.textContent = "Score: 0";
  startBtn.style.display = "none";
  restartBtn.style.display = "none";
  message.textContent = "";
  startRound();
}

function endGame() {
  message.textContent = `Конец! Ваш счёт: ${score}`;
  restartBtn.style.display = "inline-block";
}

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

/**
 * Jogo da Velha — lógica, placar e inteligência artificial.
 * A IA oferece níveis Fácil, Médio e Difícil (Minimax com poda alfa-beta).
 */

const boardEl = document.getElementById('board');
const cells = [...document.querySelectorAll('.cell')];
const statusEl = document.getElementById('status');
const turnEl = document.getElementById('turn');
const btn1p = document.getElementById('btn1p');
const btn2p = document.getElementById('btn2p');
const btnReset = document.getElementById('btnReset');
const difficultyControl = document.getElementById('difficultyControl');
const difficultySelect = document.getElementById('difficulty');
const btnNewGame = document.getElementById('btnNewGame');
const scoreXEl = document.getElementById('scoreX');
const scoreOEl = document.getElementById('scoreO');
const scoreTieEl = document.getElementById('scoreTie');
const scoreOLabel = document.getElementById('scoreOLabel');
const roundLabel = document.getElementById('roundLabel');

const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

let board = Array(9).fill('');
let currentPlayer = 'X';
let gameOver = false;
let mode = '1p';
let difficulty = 'medium';
let round = 1;

// Cada nova partida invalida qualquer jogada do computador que esteja aguardando.
let gameToken = 0;
let computerTimer = null;

const scores = { X: 0, O: 0, tie: 0 };

/** Inicia uma partida sem alterar o placar acumulado. */
function init() {
  gameToken += 1;
  clearTimeout(computerTimer);
  board = Array(9).fill('');
  currentPlayer = 'X';
  gameOver = false;

  cells.forEach((cell, index) => {
    cell.textContent = '';
    cell.className = 'cell';
    cell.disabled = false;
    cell.setAttribute('aria-label', `Casa ${index + 1}, vazia`);
  });

  roundLabel.textContent = `PARTIDA ${String(round).padStart(2, '0')}`;
  updateStatus();
  updateModeLabels();
}

/** Atualiza o texto de status sem inserir HTML dinâmico na página. */
function updateStatus(message = '') {
  statusEl.replaceChildren();

  if (message) {
    statusEl.textContent = message;
    return;
  }

  statusEl.append('Vez de ');
  const marker = document.createElement('strong');
  marker.id = 'turn';
  marker.textContent = currentPlayer;
  statusEl.append(marker);
}

/** Mantém os nomes e estados dos modos sincronizados com a interface. */
function updateModeLabels() {
  const isSinglePlayer = mode === '1p';
  btn1p.classList.toggle('active', isSinglePlayer);
  btn2p.classList.toggle('active', !isSinglePlayer);
  btn1p.setAttribute('aria-pressed', String(isSinglePlayer));
  btn2p.setAttribute('aria-pressed', String(!isSinglePlayer));
  scoreOLabel.textContent = isSinglePlayer ? 'Computador O' : 'Jogador O';
  difficultyControl.hidden = !isSinglePlayer;
}

/** Trata somente cliques em casas válidas e livres. */
function handleClick(event) {
  const cell = event.target.closest('.cell');
  if (!cell || gameOver || currentPlayer !== 'X' && mode === '1p') return;

  const index = Number(cell.dataset.index);
  if (!Number.isInteger(index) || index < 0 || index > 8 || board[index] !== '') return;
  makeMove(index, currentPlayer);
}

/** Aplica uma jogada e decide se a partida continua, termina ou chama a IA. */
function makeMove(index, player) {
  if (gameOver || board[index] !== '') return;

  board[index] = player;
  const cell = cells[index];
  cell.textContent = player;
  cell.classList.add(player.toLowerCase(), 'filled');
  cell.disabled = true;
  cell.setAttribute('aria-label', `Casa ${index + 1}, ${player}`);

  const winningLine = checkWin(board, player);
  if (winningLine) {
    finishGame(winningLine, player);
    return;
  }

  if (board.every(Boolean)) {
    finishGame(null, 'tie');
    return;
  }

  currentPlayer = player === 'X' ? 'O' : 'X';
  updateStatus();

  if (mode === '1p' && currentPlayer === 'O') {
    const tokenAtSchedule = gameToken;
    computerTimer = setTimeout(() => {
      // Impede que uma jogada antiga afete uma partida reiniciada ou outro modo.
      if (tokenAtSchedule !== gameToken || gameOver || mode !== '1p') return;
      computerMove();
    }, 420);
  }
}

/** Retorna a linha vencedora ou null quando ainda não há vencedor. */
function checkWin(state, player) {
  return WINNING_LINES.find((line) => line.every((index) => state[index] === player)) || null;
}

/** Atualiza placar, bloqueia o tabuleiro e destaca a linha vencedora. */
function finishGame(winningLine, result) {
  gameOver = true;
  clearTimeout(computerTimer);

  if (result === 'tie') {
    scores.tie += 1;
    scoreTieEl.textContent = scores.tie;
    updateStatus('Deu velha! A partida terminou empatada.');
  } else {
    scores[result] += 1;
    (result === 'X' ? scoreXEl : scoreOEl).textContent = scores[result];
    winningLine.forEach((index) => cells[index].classList.add('winning'));
    updateStatus(`${result} venceu a partida!`);
  }

  cells.forEach((cell) => {
    cell.disabled = true;
    cell.classList.add('disabled');
  });
}

/** Lista os índices ainda disponíveis no tabuleiro informado. */
function getEmptyCells(state) {
  return state.reduce((empty, value, index) => {
    if (!value) empty.push(index);
    return empty;
  }, []);
}

/**
 * Minimax: O maximiza e X minimiza a pontuação.
 * A profundidade favorece vitórias rápidas e posterga derrotas inevitáveis.
 * Alfa-beta elimina ramos que não podem melhorar o resultado encontrado.
 */
function minimax(state, depth, isMaximizing, alpha, beta) {
  if (checkWin(state, 'O')) return 10 - depth;
  if (checkWin(state, 'X')) return depth - 10;

  const empty = getEmptyCells(state);
  if (empty.length === 0) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (const index of empty) {
      state[index] = 'O';
      best = Math.max(best, minimax(state, depth + 1, false, alpha, beta));
      state[index] = '';
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  }

  let best = Infinity;
  for (const index of empty) {
    state[index] = 'X';
    best = Math.min(best, minimax(state, depth + 1, true, alpha, beta));
    state[index] = '';
    beta = Math.min(beta, best);
    if (beta <= alpha) break;
  }
  return best;
}

/** Encontra uma jogada imediata para o símbolo informado, se existir. */
function findImmediateMove(player) {
  return getEmptyCells(board).find((index) => {
    board[index] = player;
    const wins = Boolean(checkWin(board, player));
    board[index] = '';
    return wins;
  });
}

/**
 * Fácil: aleatória. Médio: vence ou bloqueia ameaças imediatas.
 * Difícil: Minimax completo com poda alfa-beta.
 */
function computerMove() {
  if (gameOver || currentPlayer !== 'O' || mode !== '1p') return;

  const available = getEmptyCells(board);
  if (available.length === 0) return;

  if (difficulty === 'easy') {
    makeMove(available[Math.floor(Math.random() * available.length)], 'O');
    return;
  }

  if (difficulty === 'medium') {
    const winningMove = findImmediateMove('O');
    const blockingMove = findImmediateMove('X');
    const chosen = winningMove ?? blockingMove ??
      available[Math.floor(Math.random() * available.length)];
    makeMove(chosen, 'O');
    return;
  }

  let bestScore = -Infinity;
  let bestMoves = [];

  available.forEach((index) => {
    board[index] = 'O';
    const score = minimax(board, 0, false, -Infinity, Infinity);
    board[index] = '';

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [index];
    } else if (score === bestScore) {
      bestMoves.push(index);
    }
  });

  // Alternar entre jogadas igualmente boas deixa as partidas menos previsíveis.
  const chosenIndex = bestMoves[Math.floor(Math.random() * bestMoves.length)];
  makeMove(chosenIndex, 'O');
}

/** Troca de modo inicia uma nova partida e mantém o placar da sessão. */
function setMode(nextMode) {
  if (mode === nextMode) return;
  mode = nextMode;
  updateModeLabels();
  round += 1;
  init();
}

cells.forEach((cell) => cell.addEventListener('click', handleClick));
difficultySelect.addEventListener('change', () => {
  difficulty = difficultySelect.value;
  round += 1;
  init();
});

btn1p.addEventListener('click', () => setMode('1p'));
btn2p.addEventListener('click', () => setMode('2p'));

btnNewGame.addEventListener('click', () => {
  round += 1;
  init();
});

btnReset.addEventListener('click', () => {
  scores.X = 0;
  scores.O = 0;
  scores.tie = 0;
  scoreXEl.textContent = '0';
  scoreOEl.textContent = '0';
  scoreTieEl.textContent = '0';
  round = 1;
  init();
});

init();
<template>
  <div class="chess-layout">
    <Sidebar
      :active-tab="mode"
      :user="currentUser"
      @select-mode="switchMode"
      @open-auth="openAuthModal"
      @logout="handleLogout"
    />

    <!-- Мобільна верхня шапка -->
    <header class="mobile-header">
      <div class="mobile-brand">
        <span class="mobile-knight">♞</span>
        <span>Chess<span class="accent">.ua</span></span>
      </div>

      <div v-if="!currentUser" class="mobile-auth-actions">
        <button type="button" class="m-btn-login" @click="openAuthModal('login')">Log In</button>
        <button type="button" class="m-btn-signup" @click="openAuthModal('signup')">Sign Up</button>
      </div>
      <div v-else class="mobile-user-pill">
        <span>⭐ {{ currentUser.rating }}</span>
        <button type="button" class="m-logout" @click="handleLogout">Вийти</button>
      </div>
    </header>

    <!-- =========================================================
         1. ЕКРАН ДЛЯ НЕЗАРЕЄСТРОВАНИХ КОРИСТУВАЧІВ (як на Chess.com)
         ========================================================= -->
    <main v-if="!currentUser" class="guest-landing">
      <div class="landing-container">
        <!-- Ліва частина: демонстраційна дошка з матом як на скріншоті -->
        <div class="landing-board-box">
          <div class="chess-board demo-board">
            <template v-for="rowIdx in [0, 1, 2, 3, 4, 5, 6, 7]" :key="rowIdx">
              <div
                v-for="colIdx in [0, 1, 2, 3, 4, 5, 6, 7]"
                :key="`${rowIdx}-${colIdx}`"
                class="board-square"
                :class="[
                  isLightSquare(rowIdx, colIdx) ? 'sq-light' : 'sq-dark',
                  {
                    'sq-demo-check': squareName(rowIdx, colIdx) === 'e8',
                    'sq-last-move':
                      squareName(rowIdx, colIdx) === 'h5' ||
                      squareName(rowIdx, colIdx) === 'f7'
                  }
                ]"
              >
                <!-- Червоний значок мату біля чорного короля на e8 -->
                <span v-if="squareName(rowIdx, colIdx) === 'e8'" class="mate-badge-red">
                  #
                </span>
                <!-- Зелена корона переможця біля білого короля на e1 -->
                <span v-if="squareName(rowIdx, colIdx) === 'e1'" class="win-badge-green">
                  ♛
                </span>

                <img
                  v-if="demoBoard[rowIdx]?.[colIdx]"
                  :src="
                    getPieceSvg(
                      demoBoard[rowIdx][colIdx].color,
                      demoBoard[rowIdx][colIdx].type
                    )
                  "
                  class="chess-piece-img"
                  alt=""
                />
              </div>
            </template>
          </div>
        </div>

        <!-- Права частина: заголовок + кнопка Get Started -->
        <div class="landing-hero">
          <h1 class="hero-title">
            Play Chess Online<br />
            on the #1 Site!
          </h1>
          <p class="hero-subtitle">
            Приєднуйтесь до шахової спільноти, грайте проти комп'ютера, вирішуйте задачі та зберігайте свій прогрес!
          </p>

          <button
            type="button"
            class="btn-get-started"
            @click="openAuthModal('signup')"
          >
            Get Started
          </button>

          <div class="hero-stats">
            <div class="stat-item">
              <strong>100%</strong>
              <span>Безкоштовна гра</span>
            </div>
            <div class="stat-item">
              <strong>Elo</strong>
              <span>Система рейтингу</span>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- =========================================================
         2. ПОВНОЦІННА ІГРОВА ЗОНА ДЛЯ ЗАРЕЄСТРОВАНИХ ГРАВЦІВ
         ========================================================= -->
    <main v-else class="chess-workspace">
      <section class="board-column">
        <!-- Верхній гравець -->
        <div class="player-bar">
          <div class="player-info">
            <div class="player-avatar black-avatar">
              {{ mode === 'bot' ? '🤖' : '♚' }}
            </div>
            <div class="player-meta">
              <div class="player-name">
                {{ mode === 'bot' ? 'Stockfish Lite (Бот)' : 'Чорні фігури' }}
              </div>
              <div class="captured-pieces">
                <span v-for="(p, i) in capturedByBlack" :key="i">{{ unicodePiece(p, 'w') }}</span>
              </div>
            </div>
          </div>
          <div class="player-clock" :class="{ active: turn === 'b' && !gameOver }">
            {{ formatTime(blackTime) }}
          </div>
        </div>

        <!-- ДОШКА 8x8 -->
        <div class="board-wrapper">
          <div class="chess-board">
            <template v-for="rowIdx in displayRows" :key="rowIdx">
              <div
                v-for="colIdx in displayCols"
                :key="squareName(rowIdx, colIdx)"
                class="board-square"
                :class="[
                  isLightSquare(rowIdx, colIdx) ? 'sq-light' : 'sq-dark',
                  {
                    'sq-selected': selectedSquare === squareName(rowIdx, colIdx),
                    'sq-last-move': isLastMoveSquare(squareName(rowIdx, colIdx)),
                    'sq-check': isKingInCheckSquare(squareName(rowIdx, colIdx))
                  }
                ]"
                @click="handleSquareClick(squareName(rowIdx, colIdx))"
              >
                <span
                  v-if="colIdx === displayCols[0]"
                  class="coord-rank"
                  :class="isLightSquare(rowIdx, colIdx) ? 'text-dark' : 'text-light'"
                >
                  {{ 8 - rowIdx }}
                </span>
                <span
                  v-if="rowIdx === displayRows[7]"
                  class="coord-file"
                  :class="isLightSquare(rowIdx, colIdx) ? 'text-dark' : 'text-light'"
                >
                  {{ files[colIdx] }}
                </span>

                <span
                  v-if="legalTargets.includes(squareName(rowIdx, colIdx))"
                  :class="getPieceAt(rowIdx, colIdx) ? 'capture-ring' : 'move-dot'"
                ></span>

                <img
                  v-if="getPieceAt(rowIdx, colIdx)"
                  :src="getPieceSvg(getPieceAt(rowIdx, colIdx).color, getPieceAt(rowIdx, colIdx).type)"
                  :alt="getPieceAt(rowIdx, colIdx).type"
                  class="chess-piece-img"
                  draggable="false"
                />
              </div>
            </template>
          </div>

          <div v-if="gameOver" class="game-over-modal">
            <div class="game-over-card">
              <h2>{{ gameResultTitle }}</h2>
              <p>{{ gameResultSubtitle }}</p>
              <button type="button" class="btn-primary-green" @click="resetGame">
                Нова гра
              </button>
            </div>
          </div>
        </div>

        <!-- Нижній гравець -->
        <div class="player-bar">
          <div class="player-info">
            <div class="player-avatar white-avatar">♔</div>
            <div class="player-meta">
              <div class="player-name">
                {{ currentUser.username }} ({{ currentUser.rating }})
              </div>
              <div class="captured-pieces">
                <span v-for="(p, i) in capturedByWhite" :key="i">{{ unicodePiece(p, 'b') }}</span>
              </div>
            </div>
          </div>
          <div class="player-clock" :class="{ active: turn === 'w' && !gameOver }">
            {{ formatTime(whiteTime) }}
          </div>
        </div>
      </section>

      <!-- ПРАВА ПАНЕЛЬ -->
      <aside class="control-panel">
        <div class="panel-header desktop-only">
          <h3>
            {{
              mode === 'bot'
                ? '🤖 Гра проти комп’ютера'
                : mode === 'puzzles'
                  ? '🧩 Тактична задача'
                  : '⚔️ Швидка партія'
            }}
          </h3>
        </div>

        <div v-if="mode !== 'puzzles'" class="time-presets">
          <button
            v-for="sec in [180, 300, 600]"
            :key="sec"
            type="button"
            class="time-btn"
            :class="{ active: initialTime === sec }"
            @click="setTimeControl(sec)"
          >
            ⏱ {{ sec / 60 }} хв
          </button>
        </div>

        <div v-if="mode === 'puzzles'" class="puzzle-box">
          <p class="puzzle-task">{{ currentPuzzle.hint }}</p>
          <p v-if="puzzleStatus" class="puzzle-feedback" :class="puzzleStatusType">
            {{ puzzleStatus }}
          </p>
          <button type="button" class="btn-secondary" @click="nextPuzzle">
            Наступна задача →
          </button>
        </div>

        <div class="moves-history">
          <div class="moves-title desktop-only">Хід партії</div>
          <div v-if="movePairs.length === 0" class="moves-empty">
            Зробіть перший хід білими
          </div>
          <div v-else class="moves-list">
            <div v-for="(pair, idx) in movePairs" :key="idx" class="move-row">
              <span class="move-num">{{ idx + 1 }}.</span>
              <span class="move-san">{{ pair.white }}</span>
              <span class="move-san">{{ pair.black || '' }}</span>
            </div>
          </div>
        </div>

        <div class="panel-actions">
          <button type="button" class="btn-primary-green" @click="resetGame">
            ▶ Нова гра
          </button>
          <div class="secondary-row">
            <button type="button" class="btn-secondary" @click="isFlipped = !isFlipped">
              ⇅ Перевернути
            </button>
            <button
              v-if="!gameOver && mode !== 'puzzles'"
              type="button"
              class="btn-secondary danger"
              @click="resignGame"
            >
              🏳️ Здатися
            </button>
          </div>
        </div>
      </aside>
    </main>

    <!-- Модальне вікно реєстрації / входу -->
    <AuthModal
      v-if="showAuthModal"
      :initial-mode="authModalMode"
      @close="showAuthModal = false"
      @authenticated="onUserAuthenticated"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Chess } from 'chess.js'
import Sidebar from './components/Sidebar.vue'
import AuthModal from './components/AuthModal.vue'
import { getCurrentUser, logoutUser, updateUserStats } from './utils/storage.js'

const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']

// Стан користувача та авторизації
const currentUser = ref(getCurrentUser())
const showAuthModal = ref(false)
const authModalMode = ref('signup')

const openAuthModal = (targetMode = 'signup') => {
  authModalMode.value = targetMode
  showAuthModal.value = true
}

const onUserAuthenticated = (user) => {
  currentUser.value = user
  showAuthModal.value = false
  resetGame()
}

const handleLogout = () => {
  logoutUser()
  currentUser.value = null
}

// Демонстраційна позиція для незареєстрованих (Дитячий мат як на скріншоті Chess.com)
const demoChess = new Chess('r1bqk2r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4')
const demoBoard = demoChess.board()

// Ігрова логіка
const mode = ref('bot')
const isFlipped = ref(false)
const initialTime = ref(300)
const whiteTime = ref(300)
const blackTime = ref(300)

const chess = new Chess()
const boardState = ref(chess.board())
const turn = ref('w')
const selectedSquare = ref(null)
const legalTargets = ref([])
const lastMove = ref(null)
const history = ref([])

const gameOver = ref(false)
const gameResultTitle = ref('')
const gameResultSubtitle = ref('')

const puzzles = [
  {
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    hint: 'Хід білих: поставте мат по 8-й горизонталі!',
    solutionSan: 'Rd8#'
  },
  {
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    hint: 'Хід білих: класичний «дитячий мат»!',
    solutionSan: 'Qxf7#'
  },
  {
    fen: '5rk1/5ppp/8/8/8/8/1Q4PP/6K1 w - - 0 1',
    hint: 'Хід білих: знайдіть мат ферзем!',
    solutionSan: 'Qxg7#'
  }
]
const puzzleIndex = ref(0)
const puzzleStatus = ref('')
const puzzleStatusType = ref('')
const currentPuzzle = computed(() => puzzles[puzzleIndex.value])

const displayRows = computed(() =>
  isFlipped.value ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7]
)
const displayCols = computed(() =>
  isFlipped.value ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7]
)

const squareName = (rowIdx, colIdx) => `${files[colIdx]}${8 - rowIdx}`
const isLightSquare = (rowIdx, colIdx) => (rowIdx + colIdx) % 2 === 0
const getPieceAt = (rowIdx, colIdx) => boardState.value[rowIdx]?.[colIdx] || null

const isLastMoveSquare = (sq) =>
  lastMove.value && (lastMove.value.from === sq || lastMove.value.to === sq)

const isKingInCheckSquare = (sq) => {
  if (!chess.inCheck()) return false
  const col = files.indexOf(sq[0])
  const row = 8 - Number(sq[1])
  const piece = getPieceAt(row, col)
  return piece && piece.type === 'k' && piece.color === turn.value
}

const pieceSvgMap = {
  wp: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Chess_plt45.svg',
  wr: 'https://upload.wikimedia.org/wikipedia/commons/7/72/Chess_rlt45.svg',
  wn: 'https://upload.wikimedia.org/wikipedia/commons/7/70/Chess_nlt45.svg',
  wb: 'https://upload.wikimedia.org/wikipedia/commons/b/b1/Chess_blt45.svg',
  wq: 'https://upload.wikimedia.org/wikipedia/commons/1/15/Chess_qlt45.svg',
  wk: 'https://upload.wikimedia.org/wikipedia/commons/4/42/Chess_klt45.svg',
  bp: 'https://upload.wikimedia.org/wikipedia/commons/c/c7/Chess_pdt45.svg',
  br: 'https://upload.wikimedia.org/wikipedia/commons/f/ff/Chess_rdt45.svg',
  bn: 'https://upload.wikimedia.org/wikipedia/commons/e/ef/Chess_ndt45.svg',
  bb: 'https://upload.wikimedia.org/wikipedia/commons/9/98/Chess_bdt45.svg',
  bq: 'https://upload.wikimedia.org/wikipedia/commons/4/47/Chess_qdt45.svg',
  bk: 'https://upload.wikimedia.org/wikipedia/commons/f/f0/Chess_kdt45.svg'
}
const getPieceSvg = (color, type) => pieceSvgMap[`${color}${type}`]

const unicodePiece = (type, color) => {
  const map = {
    w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
    b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
  }
  return map[color]?.[type] || ''
}

const recordGameOutcome = (outcome) => {
  if (!currentUser.value || mode.value === 'puzzles') return
  const updated = updateUserStats(currentUser.value.email, { result: outcome })
  if (updated) currentUser.value = updated
}

const syncState = () => {
  boardState.value = chess.board()
  turn.value = chess.turn()
  history.value = chess.history()

  if (chess.isCheckmate() && !gameOver.value) {
    gameOver.value = true
    const whiteWon = chess.turn() === 'b'
    gameResultTitle.value = whiteWon ? 'Білі перемогли!' : 'Чорні перемогли!'
    gameResultSubtitle.value = whiteWon ? 'Мат! +12 Elo' : 'Мат! -10 Elo'
    recordGameOutcome(whiteWon ? 'win' : 'loss')
  } else if (chess.isDraw() && !gameOver.value) {
    gameOver.value = true
    gameResultTitle.value = 'Нічия!'
    gameResultSubtitle.value = 'Пат або недостатньо матеріалу (+2 Elo)'
    recordGameOutcome('draw')
  }
}

const capturedByWhite = computed(() => {
  const verbose = chess.history({ verbose: true })
  return verbose.filter((m) => m.color === 'w' && m.captured).map((m) => m.captured)
})
const capturedByBlack = computed(() => {
  const verbose = chess.history({ verbose: true })
  return verbose.filter((m) => m.color === 'b' && m.captured).map((m) => m.captured)
})

const movePairs = computed(() => {
  const pairs = []
  for (let i = 0; i < history.value.length; i += 2) {
    pairs.push({
      white: history.value[i],
      black: history.value[i + 1]
    })
  }
  return pairs
})

const makeBotMove = () => {
  if (gameOver.value || chess.turn() !== 'b') return
  const moves = chess.moves({ verbose: true })
  if (moves.length === 0) return

  const captures = moves.filter((m) => m.captured)
  const chosen =
    captures.length > 0
      ? captures[Math.floor(Math.random() * captures.length)]
      : moves[Math.floor(Math.random() * moves.length)]

  const result = chess.move(chosen)
  if (result) {
    lastMove.value = { from: result.from, to: result.to }
    syncState()
  }
}

const handleSquareClick = (sq) => {
  if (gameOver.value) return
  if (mode.value === 'bot' && turn.value === 'b') return

  if (selectedSquare.value && legalTargets.value.includes(sq)) {
    const moveObj = chess.move({
      from: selectedSquare.value,
      to: sq,
      promotion: 'q'
    })

    if (moveObj) {
      lastMove.value = { from: moveObj.from, to: moveObj.to }
      selectedSquare.value = null
      legalTargets.value = []

      if (mode.value === 'puzzles') {
        boardState.value = chess.board()
        history.value = chess.history()
        if (moveObj.san === currentPuzzle.value.solutionSan || chess.isCheckmate()) {
          puzzleStatus.value = '✅ Задачу вирішено! (+5 Elo)'
          puzzleStatusType.value = 'success'
          if (currentUser.value) {
            const updated = updateUserStats(currentUser.value.email, { puzzleSolved: true })
            if (updated) currentUser.value = updated
          }
        } else {
          puzzleStatus.value = '❌ Спробуйте інший хід'
          puzzleStatusType.value = 'error'
          setTimeout(() => {
            chess.undo()
            lastMove.value = null
            boardState.value = chess.board()
            history.value = chess.history()
          }, 600)
        }
        return
      }

      syncState()

      if (mode.value === 'bot' && !gameOver.value) {
        setTimeout(makeBotMove, 360)
      }
      return
    }
  }

  const moves = chess.moves({ square: sq, verbose: true })
  if (moves.length > 0) {
    selectedSquare.value = sq
    legalTargets.value = moves.map((m) => m.to)
  } else {
    selectedSquare.value = null
    legalTargets.value = []
  }
}

const resetGame = () => {
  if (mode.value === 'puzzles') {
    chess.load(currentPuzzle.value.fen)
    puzzleStatus.value = ''
  } else {
    chess.reset()
  }
  selectedSquare.value = null
  legalTargets.value = []
  lastMove.value = null
  gameOver.value = false
  whiteTime.value = initialTime.value
  blackTime.value = initialTime.value
  syncState()
}

const switchMode = (newMode) => {
  mode.value = newMode
  resetGame()
}

const nextPuzzle = () => {
  puzzleIndex.value = (puzzleIndex.value + 1) % puzzles.length
  resetGame()
}

const setTimeControl = (sec) => {
  initialTime.value = sec
  resetGame()
}

const resignGame = () => {
  gameOver.value = true
  const whiteLost = turn.value === 'w'
  gameResultTitle.value = whiteLost ? 'Чорні перемогли!' : 'Білі перемогли!'
  gameResultSubtitle.value = whiteLost ? 'Ви здалися (-10 Elo)' : 'Суперник здався (+12 Elo)'
  recordGameOutcome(whiteLost ? 'loss' : 'win')
}

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s < 10 ? '0' : ''}${s}`
}

let timerInterval = null
onMounted(() => {
  timerInterval = setInterval(() => {
    if (!currentUser.value || gameOver.value || mode.value === 'puzzles' || history.value.length === 0) {
      return
    }
    if (turn.value === 'w') {
      if (whiteTime.value > 0) whiteTime.value--
      else {
        gameOver.value = true
        gameResultTitle.value = 'Чорні перемогли!'
        gameResultSubtitle.value = 'Час білих вичерпано (-10 Elo)'
        recordGameOutcome('loss')
      }
    } else {
      if (blackTime.value > 0) blackTime.value--
      else {
        gameOver.value = true
        gameResultTitle.value = 'Білі перемогли!'
        gameResultSubtitle.value = 'Час чорних вичерпано (+12 Elo)'
        recordGameOutcome('win')
      }
    }
  }, 1000)
})

onUnmounted(() => clearInterval(timerInterval))
</script>

<style scoped>
.chess-layout {
  display: flex;
  min-height: 100vh;
  background: var(--bg-main);
}

.mobile-header {
  display: none;
}

/* =========================================
   ГОЛОВНА СТОРІНКА ДЛЯ ГОСТЕЙ (CHESS.COM)
   ========================================= */
.guest-landing {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px 32px;
  background: #302e2b;
}

.landing-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 56px;
  max-width: 1040px;
  width: 100%;
}

.landing-board-box {
  width: min(460px, 46vw);
  aspect-ratio: 1 / 1;
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.55);
  flex-shrink: 0;
}

.sq-demo-check {
  background-color: #e04b4b !important;
}

.mate-badge-red {
  position: absolute;
  top: -4px;
  right: -4px;
  width: 24px;
  height: 24px;
  background: #dc2626;
  color: #fff;
  font-weight: 900;
  font-size: 13px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
}

.win-badge-green {
  position: absolute;
  top: -4px;
  right: -4px;
  width: 24px;
  height: 24px;
  background: #81b64c;
  color: #fff;
  font-size: 13px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
}

.landing-hero {
  max-width: 420px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.hero-title {
  font-size: clamp(32px, 3.8vw, 46px);
  font-weight: 900;
  line-height: 1.12;
  margin-bottom: 14px;
  color: #ffffff;
}

.hero-subtitle {
  font-size: 16px;
  color: #c5c2bc;
  line-height: 1.5;
  margin-bottom: 26px;
}

.btn-get-started {
  width: 100%;
  max-width: 320px;
  background: #81b64c;
  color: #fff;
  border: none;
  border-bottom: 5px solid #45753c;
  padding: 16px 24px;
  border-radius: 10px;
  font-size: 21px;
  font-weight: 800;
  transition: transform 0.1s, background 0.15s;
}

.btn-get-started:hover {
  background: #96c961;
  transform: translateY(-1px);
}

.hero-stats {
  display: flex;
  gap: 32px;
  margin-top: 26px;
  padding-top: 20px;
  border-top: 1px solid #423f3b;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-item strong {
  font-size: 18px;
  color: #fff;
}

.stat-item span {
  font-size: 12px;
  color: #b0aea9;
}

/* =========================================
   ІГРОВА ЗОНА ДЛЯ ЗАРЕЄСТРОВАНИХ
   ========================================= */
.chess-workspace {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 24px;
  padding: 20px;
}

.board-column {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: min(540px, 68vh);
}

.player-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--bg-panel);
  padding: 6px 10px;
  border-radius: 6px;
}

.player-info {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.player-avatar {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.white-avatar {
  background: #ebecd0;
  color: #161512;
}

.black-avatar {
  background: #383633;
  color: #fff;
}

.player-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.player-name {
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.captured-pieces {
  font-size: 13px;
  color: var(--text-muted);
  height: 16px;
  line-height: 16px;
}

.player-clock {
  background: #1b1a17;
  color: var(--text-muted);
  font-size: 17px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  padding: 5px 12px;
  border-radius: 6px;
  border: 1px solid var(--border-color);
  flex-shrink: 0;
}

.player-clock.active {
  background: #2b2925;
  color: #fff;
  border-color: var(--accent-green);
}

.board-wrapper {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.65);
}

.chess-board {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  grid-template-rows: repeat(8, 1fr);
  width: 100%;
  height: 100%;
}

.board-square {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.sq-light {
  background-color: var(--board-light);
}

.sq-dark {
  background-color: var(--board-dark);
}

.sq-selected {
  background-color: #f6f669 !important;
}

.sq-last-move {
  background-color: rgba(246, 246, 105, 0.55);
}

.sq-check {
  background: radial-gradient(circle, #ef4444 25%, transparent 75%);
}

.coord-rank {
  position: absolute;
  top: 2px;
  left: 3px;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
}

.coord-file {
  position: absolute;
  bottom: 2px;
  right: 3px;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
}

.text-dark {
  color: var(--board-dark);
}

.text-light {
  color: var(--board-light);
}

.move-dot {
  width: 30%;
  height: 30%;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.22);
  pointer-events: none;
}

.capture-ring {
  position: absolute;
  inset: 6%;
  border-radius: 50%;
  border: 4px solid rgba(0, 0, 0, 0.22);
  pointer-events: none;
}

.chess-piece-img {
  width: 84%;
  height: 84%;
  object-fit: contain;
  z-index: 2;
  pointer-events: none;
}

.game-over-modal {
  position: absolute;
  inset: 0;
  background: rgba(22, 21, 18, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  padding: 16px;
}

.game-over-card {
  background: var(--bg-sidebar);
  border: 1px solid var(--border-color);
  padding: 20px 24px;
  border-radius: 12px;
  text-align: center;
  max-width: 280px;
  width: 100%;
}

.game-over-card h2 {
  font-size: 22px;
  margin-bottom: 6px;
}

.game-over-card p {
  color: var(--text-muted);
  margin-bottom: 16px;
  font-size: 14px;
}

.control-panel {
  width: 320px;
  height: min(636px, 84vh);
  background: var(--bg-sidebar);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  padding: 14px;
  background: var(--bg-panel);
  border-bottom: 1px solid var(--border-color);
  text-align: center;
  font-size: 15px;
}

.time-presets {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  padding: 10px 12px;
  border-bottom: 1px solid var(--border-color);
}

.time-btn {
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  color: #fff;
  padding: 8px 4px;
  border-radius: 6px;
  font-weight: 700;
  font-size: 12px;
}

.time-btn.active,
.time-btn:hover {
  border-color: var(--accent-green);
  background: var(--bg-hover);
}

.puzzle-box {
  padding: 12px;
  background: var(--bg-panel);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.puzzle-task {
  font-size: 13px;
  font-weight: 600;
}

.puzzle-feedback {
  font-size: 13px;
  font-weight: 700;
}

.puzzle-feedback.success {
  color: var(--accent-green);
}

.puzzle-feedback.error {
  color: #ef4444;
}

.moves-history {
  flex: 1;
  overflow-y: auto;
  padding: 10px 12px;
}

.moves-title {
  font-size: 11px;
  text-transform: uppercase;
  color: var(--text-muted);
  font-weight: 700;
  margin-bottom: 6px;
}

.moves-empty {
  color: var(--text-muted);
  font-size: 13px;
  padding: 16px 0;
  text-align: center;
}

.move-row {
  display: grid;
  grid-template-columns: 32px 1fr 1fr;
  padding: 4px 8px;
  font-size: 13px;
  border-radius: 4px;
}

.move-row:nth-child(odd) {
  background: rgba(255, 255, 255, 0.03);
}

.move-num {
  color: var(--text-muted);
}

.move-san {
  font-weight: 600;
}

.panel-actions {
  padding: 12px;
  background: var(--bg-panel);
  border-top: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.btn-primary-green {
  width: 100%;
  background: var(--accent-green);
  color: #fff;
  border: none;
  border-bottom: 3px solid var(--accent-green-shadow);
  padding: 11px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 800;
}

.btn-primary-green:hover {
  background: var(--accent-green-hover);
}

.secondary-row {
  display: flex;
  gap: 8px;
}

.btn-secondary {
  flex: 1;
  background: var(--bg-hover);
  color: #fff;
  border: 1px solid var(--border-color);
  padding: 8px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
}

.btn-secondary.danger:hover {
  border-color: #ef4444;
  color: #fca5a5;
}

/* ПЛАНШЕТ */
@media (max-width: 1024px) and (min-width: 768px) {
  .landing-container {
    gap: 28px;
  }
  .landing-board-box {
    width: 340px;
  }
  .chess-workspace {
    gap: 16px;
    padding: 14px;
  }
  .board-column {
    width: min(460px, 56vw);
  }
  .control-panel {
    width: 260px;
    height: min(550px, 82vh);
  }
}

/* ТЕЛЕФОН */
@media (max-width: 767px) {
  .desktop-only {
    display: none;
  }

  .chess-layout {
    flex-direction: column;
    padding-bottom: 64px;
  }

  .mobile-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 14px;
    background: var(--bg-sidebar);
    border-bottom: 1px solid var(--border-color);
  }

  .mobile-brand {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 18px;
    font-weight: 800;
  }

  .mobile-knight {
    color: var(--accent-green);
    font-size: 22px;
  }

  .mobile-brand .accent {
    color: var(--accent-green);
  }

  .mobile-auth-actions {
    display: flex;
    gap: 8px;
  }

  .m-btn-login {
    background: #383633;
    color: #fff;
    border: none;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 700;
  }

  .m-btn-signup {
    background: #81b64c;
    color: #fff;
    border: none;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 800;
  }

  .mobile-user-pill {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13px;
    font-weight: 700;
    color: var(--accent-green);
  }

  .m-logout {
    background: #383633;
    border: none;
    color: #fff;
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 12px;
  }

  /* Адаптивний лендінг для телефону */
  .guest-landing {
    padding: 18px 16px;
  }

  .landing-container {
    flex-direction: column;
    gap: 22px;
  }

  .landing-board-box {
    width: min(340px, 88vw);
  }

  .hero-title {
    font-size: 28px;
  }

  .hero-subtitle {
    font-size: 14px;
    margin-bottom: 18px;
  }

  .chess-workspace {
    flex-direction: column;
    justify-content: flex-start;
    align-items: stretch;
    gap: 8px;
    padding: 8px 0 0;
  }

  .board-column {
    width: 100%;
    gap: 6px;
  }

  .player-bar {
    border-radius: 0;
    padding: 6px 12px;
    background: transparent;
  }

  .board-wrapper {
    border-radius: 0;
    width: 100vw;
    max-width: 100%;
  }

  .control-panel {
    width: 100%;
    height: auto;
    border-radius: 0;
    border: none;
    background: transparent;
  }

  .moves-history {
    padding: 6px 12px;
    background: var(--bg-panel);
    border-top: 1px solid var(--border-color);
    border-bottom: 1px solid var(--border-color);
    overflow-x: auto;
    overflow-y: hidden;
    white-space: nowrap;
  }

  .moves-empty {
    padding: 2px 0;
    font-size: 12px;
  }

  .moves-list {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .move-row {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 6px;
    background: rgba(255, 255, 255, 0.05) !important;
    font-size: 12px;
  }

  .panel-actions {
    background: transparent;
    border-top: none;
    padding: 10px 12px;
  }
}
</style>
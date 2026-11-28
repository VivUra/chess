<template>
  <div class="chess-layout">
    <Sidebar :active-tab="mode" @select-mode="switchMode" />

    <main class="chess-workspace">
      <!-- ЦЕНТРАЛЬНА ЗОНА З ДОШКОЮ -->
      <section class="board-column">
        <!-- Верхній гравець (Чорні або Суперник) -->
        <div class="player-bar">
          <div class="player-info">
            <div class="player-avatar black-avatar">
              {{ mode === 'bot' ? '🤖' : '♚' }}
            </div>
            <div>
              <div class="player-name">
                {{ mode === 'bot' ? 'Stockfish Lite (Бот)' : 'Чорні фігури' }}
              </div>
              <div class="captured-pieces">
                <span v-for="(p, i) in capturedByBlack" :key="i">{{ pieceSymbol(p, 'w') }}</span>
              </div>
            </div>
          </div>
          <div class="player-clock" :class="{ active: turn === 'b' && !gameOver }">
            {{ formatTime(blackTime) }}
          </div>
        </div>

        <!-- ШАХОВА ДОШКА 8x8 -->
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
                <!-- Координати по краях дошки -->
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

                <!-- Підказка можливого ходу -->
                <span
                  v-if="legalTargets.includes(squareName(rowIdx, colIdx))"
                  :class="getPieceAt(rowIdx, colIdx) ? 'capture-ring' : 'move-dot'"
                ></span>

                <!-- Шахова фігура -->
                <span
                  v-if="getPieceAt(rowIdx, colIdx)"
                  class="chess-piece"
                  :class="getPieceAt(rowIdx, colIdx).color === 'w' ? 'piece-white' : 'piece-black'"
                >
                  {{ pieceSymbol(getPieceAt(rowIdx, colIdx).type, getPieceAt(rowIdx, colIdx).color) }}
                </span>
              </div>
            </template>
          </div>

          <!-- ОВЕРЛЕЙ ЗАВЕРШЕННЯ ПАРТІЇ -->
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

        <!-- Нижній гравець (Білі) -->
        <div class="player-bar">
          <div class="player-info">
            <div class="player-avatar white-avatar">♔</div>
            <div>
              <div class="player-name">Ви (Білі фігури)</div>
              <div class="captured-pieces">
                <span v-for="(p, i) in capturedByWhite" :key="i">{{ pieceSymbol(p, 'b') }}</span>
              </div>
            </div>
          </div>
          <div class="player-clock" :class="{ active: turn === 'w' && !gameOver }">
            {{ formatTime(whiteTime) }}
          </div>
        </div>
      </section>

      <!-- ПРАВА ПАНЕЛЬ У СТИЛІ CHESS.COM -->
      <aside class="control-panel">
        <div class="panel-header">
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

        <!-- Вибір контролю часу -->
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

        <!-- Підказка для задач -->
        <div v-if="mode === 'puzzles'" class="puzzle-box">
          <p class="puzzle-task">{{ currentPuzzle.hint }}</p>
          <p v-if="puzzleStatus" class="puzzle-feedback" :class="puzzleStatusType">
            {{ puzzleStatus }}
          </p>
          <button type="button" class="btn-secondary" @click="nextPuzzle">
            Наступна задача →
          </button>
        </div>

        <!-- Історія ходів -->
        <div class="moves-history">
          <div class="moves-title">Хід партії</div>
          <div v-if="movePairs.length === 0" class="moves-empty">
            Зробіть перший хід білими фігурами
          </div>
          <div v-else class="moves-list">
            <div v-for="(pair, idx) in movePairs" :key="idx" class="move-row">
              <span class="move-num">{{ idx + 1 }}.</span>
              <span class="move-san">{{ pair.white }}</span>
              <span class="move-san">{{ pair.black || '' }}</span>
            </div>
          </div>
        </div>

        <!-- Кнопки дій -->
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
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Chess } from 'chess.js'
import Sidebar from './components/Sidebar.vue'

const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']

const mode = ref('bot') // 'play' | 'bot' | 'puzzles'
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

// Задачі (мат в 1 хід)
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

const pieceSymbol = (type, color) => {
  const map = {
    w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
    b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
  }
  return map[color]?.[type] || ''
}

const syncState = () => {
  boardState.value = chess.board()
  turn.value = chess.turn()
  history.value = chess.history()

  if (chess.isCheckmate()) {
    gameOver.value = true
    const winner = chess.turn() === 'w' ? 'Чорні' : 'Білі'
    gameResultTitle.value = `${winner} перемогли!`
    gameResultSubtitle.value = 'Мат на дошці'
  } else if (chess.isDraw()) {
    gameOver.value = true
    gameResultTitle.value = 'Нічия!'
    gameResultSubtitle.value = 'Пат або недостатньо матеріалу'
  }
}

// Підрахунок збитих фігур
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

  // Простий пріоритет: взяття фігури або шах, інакше випадковий хід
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

  // Якщо клікнули на підсвічену клітинку для ходу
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
      syncState()

      // Перевірка режиму задач
      if (mode.value === 'puzzles') {
        if (moveObj.san === currentPuzzle.value.solutionSan || chess.isCheckmate()) {
          puzzleStatus.value = '✅ Чудово! Задачу вирішено!'
          puzzleStatusType.value = 'success'
        } else {
          puzzleStatus.value = '❌ Неточний хід, спробуйте ще раз!'
          puzzleStatusType.value = 'error'
          setTimeout(() => {
            chess.undo()
            lastMove.value = null
            syncState()
          }, 650)
        }
        return
      }

      // Хід бота
      if (mode.value === 'bot' && !gameOver.value) {
        setTimeout(makeBotMove, 380)
      }
      return
    }
  }

  // Вибір власної фігури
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
  const winner = turn.value === 'w' ? 'Чорні' : 'Білі'
  gameResultTitle.value = `${winner} перемогли!`
  gameResultSubtitle.value = 'Суперник здався'
}

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s < 10 ? '0' : ''}${s}`
}

let timerInterval = null
onMounted(() => {
  timerInterval = setInterval(() => {
    if (gameOver.value || mode.value === 'puzzles' || history.value.length === 0) return
    if (turn.value === 'w') {
      if (whiteTime.value > 0) whiteTime.value--
      else {
        gameOver.value = true
        gameResultTitle.value = 'Чорні перемогли!'
        gameResultSubtitle.value = 'Час білих вичерпано'
      }
    } else {
      if (blackTime.value > 0) blackTime.value--
      else {
        gameOver.value = true
        gameResultTitle.value = 'Білі перемогли!'
        gameResultSubtitle.value = 'Час чорних вичерпано'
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

.chess-workspace {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 28px;
  padding: 20px;
  flex-wrap: wrap;
}

.board-column {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: min(92vw, 540px);
}

.player-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--bg-panel);
  padding: 8px 12px;
  border-radius: 6px;
}

.player-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.player-avatar {
  width: 36px;
  height: 36px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.white-avatar {
  background: #ebecd0;
  color: #161512;
}

.black-avatar {
  background: #383633;
  color: #fff;
}

.player-name {
  font-size: 14px;
  font-weight: 700;
}

.captured-pieces {
  font-size: 14px;
  color: var(--text-muted);
  min-height: 18px;
}

.player-clock {
  background: #1b1a17;
  color: var(--text-muted);
  font-size: 18px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  padding: 6px 14px;
  border-radius: 6px;
  border: 1px solid var(--border-color);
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
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.65);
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
  top: 3px;
  left: 4px;
  font-size: 11px;
  font-weight: 700;
}

.coord-file {
  position: absolute;
  bottom: 2px;
  right: 4px;
  font-size: 11px;
  font-weight: 700;
}

.text-dark {
  color: var(--board-dark);
}

.text-light {
  color: var(--board-light);
}

.move-dot {
  width: 28%;
  height: 28%;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.22);
  pointer-events: none;
}

.capture-ring {
  position: absolute;
  inset: 6%;
  border-radius: 50%;
  border: 5px solid rgba(0, 0, 0, 0.22);
  pointer-events: none;
}

.chess-piece {
  font-size: clamp(30px, 6.2vw, 48px);
  line-height: 1;
  z-index: 2;
  transition: transform 0.1s;
}

.chess-piece:hover {
  transform: scale(1.06);
}

.piece-white {
  color: #ffffff;
  text-shadow: 0 2px 3px rgba(0, 0, 0, 0.75);
}

.piece-black {
  color: #181715;
  text-shadow: 0 1px 1px rgba(255, 255, 255, 0.25);
}

/* Оверлей кінця партії */
.game-over-modal {
  position: absolute;
  inset: 0;
  background: rgba(22, 21, 18, 0.82);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.game-over-card {
  background: var(--bg-sidebar);
  border: 1px solid var(--border-color);
  padding: 24px 30px;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.7);
}

.game-over-card h2 {
  font-size: 24px;
  margin-bottom: 6px;
}

.game-over-card p {
  color: var(--text-muted);
  margin-bottom: 18px;
}

/* ПРАВА ПАНЕЛЬ */
.control-panel {
  width: 340px;
  max-width: 92vw;
  height: 620px;
  max-height: 85vh;
  background: var(--bg-sidebar);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  padding: 16px;
  background: var(--bg-panel);
  border-bottom: 1px solid var(--border-color);
  text-align: center;
}

.time-presets {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 14px;
  border-bottom: 1px solid var(--border-color);
}

.time-btn {
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  color: #fff;
  padding: 9px;
  border-radius: 6px;
  font-weight: 700;
  font-size: 13px;
}

.time-btn.active,
.time-btn:hover {
  border-color: var(--accent-green);
  background: var(--bg-hover);
}

.puzzle-box {
  padding: 14px;
  background: var(--bg-panel);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.puzzle-task {
  font-size: 14px;
  font-weight: 600;
}

.puzzle-feedback.success {
  color: var(--accent-green);
  font-weight: 700;
}

.puzzle-feedback.error {
  color: #ef4444;
  font-weight: 700;
}

.moves-history {
  flex: 1;
  overflow-y: auto;
  padding: 12px 14px;
}

.moves-title {
  font-size: 12px;
  text-transform: uppercase;
  color: var(--text-muted);
  font-weight: 700;
  margin-bottom: 8px;
}

.moves-empty {
  color: var(--text-muted);
  font-size: 13px;
  padding: 20px 0;
  text-align: center;
}

.move-row {
  display: grid;
  grid-template-columns: 36px 1fr 1fr;
  padding: 5px 8px;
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
  padding: 14px;
  background: var(--bg-panel);
  border-top: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.btn-primary-green {
  width: 100%;
  background: var(--accent-green);
  color: #fff;
  border: none;
  border-bottom: 4px solid var(--accent-green-shadow);
  padding: 13px;
  border-radius: 8px;
  font-size: 17px;
  font-weight: 800;
  transition: background 0.15s;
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
  padding: 9px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
}

.btn-secondary:hover {
  background: #3c3935;
}

.btn-secondary.danger:hover {
  border-color: #ef4444;
  color: #fca5a5;
}
</style>
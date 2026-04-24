<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useGameStore } from '../stores/gameStore'
import type { MiniGameType } from '../types'

const gameStore = useGameStore()

const currentMiniGame = computed(() => gameStore.currentMiniGame)
const score = ref(0)
const timeLeft = ref(5000)
const gameActive = ref(false)

interface Star {
  id: number
  x: number
  y: number
  size: number
  clicked: boolean
}

interface Fish {
  id: number
  x: number
  y: number
  speed: number
  direction: number
  caught: boolean
}

const stars = ref<Star[]>([])
const fish = ref<Fish[]>([])
const targetLetters = ref<string[]>([])
const typedLetters = ref<string[]>([])
const currentTargetIndex = ref(0)

let gameLoopId: number | null = null
let lastTime: number = 0

function startGame(gameType: MiniGameType) {
  score.value = 0
  timeLeft.value = 5000
  gameActive.value = true
  lastTime = performance.now()
  
  switch (gameType) {
    case 'click_star':
      initClickStar()
      break
    case 'catch_fish':
      initCatchFish()
      break
    case 'type_letters':
      initTypeLetters()
      break
  }
  
  startGameLoop()
}

function initClickStar() {
  stars.value = []
  for (let i = 0; i < 5; i++) {
    spawnStar()
  }
}

function spawnStar() {
  const star: Star = {
    id: Date.now() + Math.random(),
    x: 50 + Math.random() * 300,
    y: 50 + Math.random() * 250,
    size: 30 + Math.random() * 20,
    clicked: false
  }
  stars.value.push(star)
}

function initCatchFish() {
  fish.value = []
  for (let i = 0; i < 3; i++) {
    spawnFish()
  }
}

function spawnFish() {
  const direction = Math.random() > 0.5 ? 1 : -1
  const f: Fish = {
    id: Date.now() + Math.random(),
    x: direction === 1 ? -50 : 450,
    y: 50 + Math.random() * 250,
    speed: 2 + Math.random() * 3,
    direction,
    caught: false
  }
  fish.value.push(f)
}

function initTypeLetters() {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  targetLetters.value = []
  typedLetters.value = []
  currentTargetIndex.value = 0
  
  for (let i = 0; i < 10; i++) {
    targetLetters.value.push(letters[Math.floor(Math.random() * letters.length)])
  }
}

function clickStar(star: Star) {
  if (star.clicked) return
  
  star.clicked = true
  score.value += 10
  
  setTimeout(() => {
    const index = stars.value.findIndex(s => s.id === star.id)
    if (index !== -1) {
      stars.value.splice(index, 1)
      spawnStar()
    }
  }, 100)
}

function clickFish(f: Fish) {
  if (f.caught) return
  
  f.caught = true
  score.value += 15
  
  setTimeout(() => {
    const index = fish.value.findIndex(ff => ff.id === f.id)
    if (index !== -1) {
      fish.value.splice(index, 1)
      spawnFish()
    }
  }, 100)
}

function handleKeyPress(e: KeyboardEvent) {
  if (currentMiniGame.value !== 'type_letters' || !gameActive.value) return
  
  const key = e.key.toUpperCase()
  
  if (currentTargetIndex.value < targetLetters.value.length) {
    const target = targetLetters.value[currentTargetIndex.value]
    
    if (key === target) {
      typedLetters.value.push(key)
      currentTargetIndex.value++
      score.value += 5
    } else {
      score.value = Math.max(0, score.value - 2)
    }
  }
}

function startGameLoop() {
  const loop = (currentTime: number) => {
    const deltaTime = currentTime - lastTime
    lastTime = currentTime
    
    if (!gameActive.value) return
    
    timeLeft.value -= deltaTime
    
    if (timeLeft.value <= 0) {
      endMiniGame(true)
      return
    }
    
    if (currentMiniGame.value === 'catch_fish') {
      updateFish()
    }
    
    gameLoopId = requestAnimationFrame(loop)
  }
  
  gameLoopId = requestAnimationFrame(loop)
}

function updateFish() {
  for (const f of fish.value) {
    if (f.caught) continue
    
    f.x += f.speed * f.direction
    
    if ((f.direction === 1 && f.x > 450) || (f.direction === -1 && f.x < -50)) {
      f.direction *= -1
    }
  }
}

function endMiniGame(success: boolean) {
  gameActive.value = false
  
  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId)
    gameLoopId = null
  }
  
  gameStore.completeMiniGame(success && score.value > 0)
}

watch(currentMiniGame, (newGame, oldGame) => {
  if (newGame && !oldGame) {
    startGame(newGame)
  }
}, { immediate: true })

onMounted(() => {
  window.addEventListener('keydown', handleKeyPress)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyPress)
  
  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId)
  }
})

const timePercentage = computed(() => (timeLeft.value / 5000) * 100)

const gameTitle = computed(() => {
  switch (currentMiniGame.value) {
    case 'click_star':
      return '⭐ 点击星星'
    case 'catch_fish':
      return '🐟 抓鱼游戏'
    case 'type_letters':
      return '⌨️ 打字游戏'
    default:
      return '小游戏'
  }
})
</script>

<template>
  <div v-if="currentMiniGame" class="mini-game-overlay">
    <div class="mini-game-container slide-up">
      <div class="game-header">
        <h3 class="game-title">{{ gameTitle }}</h3>
        <div class="game-stats">
          <span class="stat-item">得分: <strong>{{ score }}</strong></span>
          <span class="stat-item">
            时间: 
            <div class="time-bar">
              <div 
                class="time-bar-fill"
                :style="{ width: timePercentage + '%' }"
              ></div>
            </div>
          </span>
        </div>
      </div>
      
      <div class="game-area">
        <div v-if="currentMiniGame === 'click_star'" class="click-star-area">
          <div 
            v-for="star in stars" 
            :key="star.id"
            class="star"
            :class="{ 'clicked': star.clicked }"
            :style="{ 
              left: star.x + 'px', 
              top: star.y + 'px',
              fontSize: star.size + 'px'
            }"
            @click="clickStar(star)"
          >
            ⭐
          </div>
          <p class="game-instruction">点击星星获得分数！</p>
        </div>
        
        <div v-if="currentMiniGame === 'catch_fish'" class="catch-fish-area">
          <div 
            v-for="f in fish" 
            :key="f.id"
            class="fish"
            :class="{ 'caught': f.caught }"
            :style="{ 
              left: f.x + 'px', 
              top: f.y + 'px',
              transform: f.direction === -1 ? 'scaleX(-1)' : 'scaleX(1)'
            }"
            @click="clickFish(f)"
          >
            🐟
          </div>
          <p class="game-instruction">点击游动的鱼获得分数！</p>
        </div>
        
        <div v-if="currentMiniGame === 'type_letters'" class="type-letters-area">
          <div class="letters-display">
            <span 
              v-for="(letter, index) in targetLetters" 
              :key="index"
              class="letter"
              :class="{ 
                'typed': index < currentTargetIndex,
                'current': index === currentTargetIndex,
                'remaining': index > currentTargetIndex
              }"
            >
              {{ letter }}
            </span>
          </div>
          <p class="game-instruction">按键盘输入显示的字母！</p>
        </div>
      </div>
      
      <div class="game-footer">
        <p class="hint">⚠️ 注意：松开鼠标或空格键会结束游戏！</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mini-game-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.mini-game-container {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  padding: 20px;
  width: 450px;
  max-width: 90vw;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.game-header {
  text-align: center;
  margin-bottom: 15px;
}

.game-title {
  color: white;
  font-size: 1.5rem;
  margin: 0 0 10px 0;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.game-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: white;
  font-size: 0.9rem;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.time-bar {
  width: 100px;
  height: 12px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  overflow: hidden;
}

.time-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #FF6B6B, #FFE66D);
  transition: width 0.1s ease;
}

.game-area {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  height: 350px;
  position: relative;
  overflow: hidden;
}

.click-star-area,
.catch-fish-area {
  width: 100%;
  height: 100%;
  position: relative;
}

.star {
  position: absolute;
  cursor: pointer;
  transition: transform 0.1s ease, opacity 0.1s ease;
  user-select: none;
}

.star:hover {
  transform: scale(1.2);
}

.star.clicked {
  opacity: 0;
  transform: scale(1.5);
}

.fish {
  position: absolute;
  font-size: 40px;
  cursor: pointer;
  user-select: none;
  transition: opacity 0.1s ease;
}

.fish:hover {
  transform: scale(1.2) !important;
}

.fish.caught {
  opacity: 0;
  transform: scale(1.5) !important;
}

.type-letters-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 20px;
}

.letters-display {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  margin-bottom: 20px;
}

.letter {
  width: 40px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: bold;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.letter.typed {
  background: #4CAF50;
  color: white;
}

.letter.current {
  background: #FF9800;
  color: white;
  animation: currentLetterPulse 0.8s ease-in-out infinite;
}

.letter.remaining {
  background: #e0e0e0;
  color: #666;
}

@keyframes currentLetterPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.game-instruction {
  position: absolute;
  bottom: 15px;
  left: 0;
  right: 0;
  text-align: center;
  color: #666;
  font-size: 0.9rem;
  margin: 0;
}

.game-footer {
  text-align: center;
  margin-top: 15px;
}

.hint {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.85rem;
  margin: 0;
}
</style>

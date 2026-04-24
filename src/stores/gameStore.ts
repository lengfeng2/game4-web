import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { GameState, PlayerState, WatcherState, MiniGameType, GameConfig, RandomEvent } from '../types'

export const useGameStore = defineStore('game', () => {
  const gameState = ref<GameState>('idle')
  const playerState = ref<PlayerState>('studying')
  const watcherState = ref<WatcherState>('not_watching')
  
  const score = ref(0)
  const alertValue = ref(0)
  const watchBarProgress = ref(0)
  
  const currentMiniGame = ref<MiniGameType | null>(null)
  const currentEvent = ref<RandomEvent | null>(null)
  
  const gameTime = ref(0)
  const difficulty = ref(1)
  
  const gameConfig: GameConfig = {
    maxAlertValue: 100,
    alertIncreaseRate: 2,
    alertDecreaseRate: 1,
    watcherTurnChance: 0.02,
    miniGameScore: 50,
    baseGameTime: 180
  }
  
  const isGameOver = computed(() => alertValue.value >= gameConfig.maxAlertValue)
  const currentState = computed(() => playerState.value)
  
  let gameLoopId: number | null = null
  let lastTime: number = 0
  
  function startGame() {
    gameState.value = 'playing'
    playerState.value = 'studying'
    watcherState.value = 'not_watching'
    score.value = 0
    alertValue.value = 0
    watchBarProgress.value = 0
    currentMiniGame.value = null
    currentEvent.value = null
    gameTime.value = 0
    difficulty.value = 1
    lastTime = performance.now()
    startGameLoop()
  }
  
  function endGame() {
    gameState.value = 'ended'
    stopGameLoop()
  }
  
  function startPlaying() {
    if (gameState.value !== 'playing') return
    if (watcherState.value === 'watching') {
      caughtRedHanded()
      return
    }
    playerState.value = 'playing'
    startRandomMiniGame()
  }
  
  function stopPlaying() {
    playerState.value = 'studying'
    currentMiniGame.value = null
  }
  
  function caughtRedHanded() {
    alertValue.value = gameConfig.maxAlertValue
    endGame()
  }
  
  function increaseAlert(amount: number = gameConfig.alertIncreaseRate) {
    alertValue.value = Math.min(gameConfig.maxAlertValue, alertValue.value + amount)
    if (isGameOver.value) {
      endGame()
    }
  }
  
  function decreaseAlert(amount: number = gameConfig.alertDecreaseRate) {
    alertValue.value = Math.max(0, alertValue.value - amount)
  }
  
  function addScore(points: number) {
    score.value += points
  }
  
  function startRandomMiniGame() {
    const miniGames: MiniGameType[] = ['click_star', 'catch_fish', 'type_letters']
    const randomGame = miniGames[Math.floor(Math.random() * miniGames.length)]
    currentMiniGame.value = randomGame
  }
  
  function completeMiniGame(success: boolean) {
    if (success) {
      addScore(gameConfig.miniGameScore * difficulty.value)
    }
    currentMiniGame.value = null
  }
  
  function triggerWatcherTurn() {
    if (watcherState.value !== 'not_watching') return
    
    watcherState.value = 'turning'
    watchBarProgress.value = 0
    
    const turnDuration = 2000 + Math.random() * 1000
    const startTime = performance.now()
    
    const turnAnimation = (currentTime: number) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(1, elapsed / turnDuration)
      watchBarProgress.value = progress
      
      if (progress < 0.3) {
        watcherState.value = 'turning'
      } else if (progress < 0.7) {
        watcherState.value = 'watching'
        if (playerState.value === 'playing') {
          caughtRedHanded()
          return
        }
      } else {
        watcherState.value = 'not_watching'
      }
      
      if (progress < 1) {
        requestAnimationFrame(turnAnimation)
      }
    }
    
    requestAnimationFrame(turnAnimation)
  }
  
  function startGameLoop() {
    const loop = (currentTime: number) => {
      const deltaTime = (currentTime - lastTime) / 1000
      lastTime = currentTime
      
      if (gameState.value !== 'playing') return
      
      gameTime.value += deltaTime
      difficulty.value = 1 + Math.floor(gameTime.value / 60) * 0.5
      
      if (playerState.value === 'playing') {
        increaseAlert(gameConfig.alertIncreaseRate * deltaTime * 60)
      } else {
        decreaseAlert(gameConfig.alertDecreaseRate * deltaTime * 60)
      }
      
      if (watcherState.value === 'not_watching' && Math.random() < gameConfig.watcherTurnChance * difficulty.value) {
        triggerWatcherTurn()
      }
      
      gameLoopId = requestAnimationFrame(loop)
    }
    
    gameLoopId = requestAnimationFrame(loop)
  }
  
  function stopGameLoop() {
    if (gameLoopId !== null) {
      cancelAnimationFrame(gameLoopId)
      gameLoopId = null
    }
  }
  
  function restartGame() {
    startGame()
  }
  
  return {
    gameState,
    playerState,
    watcherState,
    score,
    alertValue,
    watchBarProgress,
    currentMiniGame,
    currentEvent,
    gameTime,
    difficulty,
    gameConfig,
    isGameOver,
    currentState,
    startGame,
    endGame,
    startPlaying,
    stopPlaying,
    caughtRedHanded,
    increaseAlert,
    decreaseAlert,
    addScore,
    startRandomMiniGame,
    completeMiniGame,
    triggerWatcherTurn,
    restartGame
  }
})

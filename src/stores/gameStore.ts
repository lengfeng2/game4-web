import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { GameState, PlayerState, WatcherState, MiniGameType, GameConfig, RandomEvent, RandomEventType, SoundType } from '../types'

let audioContext: AudioContext | null = null

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
  }
  return audioContext
}

function playSoundEffect(type: SoundType) {
  try {
    const ctx = getAudioContext()
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)
    
    switch (type) {
      case 'start':
        oscillator.frequency.setValueAtTime(400, ctx.currentTime)
        oscillator.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.2)
        gainNode.gain.setValueAtTime(0.3, ctx.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3)
        oscillator.start(ctx.currentTime)
        oscillator.stop(ctx.currentTime + 0.3)
        break
      case 'click':
        oscillator.frequency.setValueAtTime(800, ctx.currentTime)
        gainNode.gain.setValueAtTime(0.2, ctx.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1)
        oscillator.start(ctx.currentTime)
        oscillator.stop(ctx.currentTime + 0.1)
        break
      case 'success':
        oscillator.type = 'sine'
        oscillator.frequency.setValueAtTime(523, ctx.currentTime)
        oscillator.frequency.setValueAtTime(659, ctx.currentTime + 0.1)
        oscillator.frequency.setValueAtTime(784, ctx.currentTime + 0.2)
        gainNode.gain.setValueAtTime(0.3, ctx.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4)
        oscillator.start(ctx.currentTime)
        oscillator.stop(ctx.currentTime + 0.4)
        break
      case 'warning':
        oscillator.type = 'sawtooth'
        oscillator.frequency.setValueAtTime(200, ctx.currentTime)
        oscillator.frequency.setValueAtTime(150, ctx.currentTime + 0.2)
        oscillator.frequency.setValueAtTime(200, ctx.currentTime + 0.4)
        gainNode.gain.setValueAtTime(0.25, ctx.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6)
        oscillator.start(ctx.currentTime)
        oscillator.stop(ctx.currentTime + 0.6)
        break
      case 'danger':
        oscillator.type = 'square'
        oscillator.frequency.setValueAtTime(100, ctx.currentTime)
        oscillator.frequency.setValueAtTime(80, ctx.currentTime + 0.15)
        gainNode.gain.setValueAtTime(0.4, ctx.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4)
        oscillator.start(ctx.currentTime)
        oscillator.stop(ctx.currentTime + 0.4)
        break
      case 'game_over':
        oscillator.type = 'sawtooth'
        oscillator.frequency.setValueAtTime(300, ctx.currentTime)
        oscillator.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.8)
        gainNode.gain.setValueAtTime(0.4, ctx.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1)
        oscillator.start(ctx.currentTime)
        oscillator.stop(ctx.currentTime + 1)
        break
      case 'get_point':
        oscillator.frequency.setValueAtTime(660, ctx.currentTime)
        oscillator.frequency.setValueAtTime(880, ctx.currentTime + 0.05)
        gainNode.gain.setValueAtTime(0.2, ctx.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15)
        oscillator.start(ctx.currentTime)
        oscillator.stop(ctx.currentTime + 0.15)
        break
      case 'switch_state':
        oscillator.type = 'sine'
        oscillator.frequency.setValueAtTime(440, ctx.currentTime)
        gainNode.gain.setValueAtTime(0.15, ctx.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15)
        oscillator.start(ctx.currentTime)
        oscillator.stop(ctx.currentTime + 0.15)
        break
    }
  } catch (e) {
    console.log('Audio not supported:', e)
  }
}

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
    alertIncreaseRate: 8,
    alertDecreaseRate: 3,
    watcherTurnChance: 0.001,
    miniGameScore: 50,
    baseGameTime: 180
  }
  
  const isGameOver = computed(() => alertValue.value >= gameConfig.maxAlertValue)
  const currentState = computed(() => playerState.value)
  
  let gameLoopId: number | null = null
  let lastTime: number = 0
  let eventTimeoutId: number | null = null
  
  const randomEvents: { type: RandomEventType; message: string; duration: number; effect: () => void }[] = [
    {
      type: 'warning',
      message: '⚠️ 老师/家长似乎要回头了...',
      duration: 3000,
      effect: () => {
        playSoundEffect('warning')
      }
    },
    {
      type: 'bonus',
      message: '🎁 获得奖励分数 +30！',
      duration: 2000,
      effect: () => {
        addScore(30)
        playSoundEffect('success')
      }
    },
    {
      type: 'distraction',
      message: '💬 老师/家长接电话了，暂时安全！',
      duration: 2000,
      effect: () => {
        playSoundEffect('click')
      }
    }
  ]
  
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
    
    playSoundEffect('start')
    startGameLoop()
  }
  
  function endGame() {
    gameState.value = 'ended'
    stopGameLoop()
    clearEventTimeout()
    playSoundEffect('game_over')
  }
  
  function startPlaying() {
    if (gameState.value !== 'playing') return
    
    if (watcherState.value === 'watching') {
      caughtRedHanded()
      return
    }
    
    if (playerState.value !== 'playing') {
      playerState.value = 'playing'
      playSoundEffect('switch_state')
      startRandomMiniGame()
    }
  }
  
  function stopPlaying() {
    if (playerState.value === 'playing') {
      playerState.value = 'studying'
      playSoundEffect('switch_state')
      currentMiniGame.value = null
    }
  }
  
  function caughtRedHanded() {
    playSoundEffect('danger')
    alertValue.value = gameConfig.maxAlertValue
    endGame()
  }
  
  function increaseAlert(amount: number) {
    const newAlert = Math.min(gameConfig.maxAlertValue, alertValue.value + amount)
    const oldValue = alertValue.value
    alertValue.value = newAlert
    
    if (oldValue < 70 && newAlert >= 70) {
      playSoundEffect('warning')
    }
    if (oldValue < 90 && newAlert >= 90) {
      playSoundEffect('danger')
    }
    
    if (isGameOver.value) {
      endGame()
    }
  }
  
  function decreaseAlert(amount: number) {
    alertValue.value = Math.max(0, alertValue.value - amount)
  }
  
  function addScore(points: number) {
    score.value += points
    if (points > 0) {
      playSoundEffect('get_point')
    }
  }
  
  function startRandomMiniGame() {
    const miniGames: MiniGameType[] = ['click_star', 'catch_fish', 'type_letters']
    const randomGame = miniGames[Math.floor(Math.random() * miniGames.length)]
    currentMiniGame.value = randomGame
  }
  
  function completeMiniGame(success: boolean) {
    if (success) {
      addScore(gameConfig.miniGameScore * difficulty.value)
      playSoundEffect('success')
    }
    currentMiniGame.value = null
  }
  
  function triggerRandomEvent() {
    if (currentEvent.value) return
    
    const eventIndex = Math.floor(Math.random() * randomEvents.length)
    const eventData = randomEvents[eventIndex]
    
    currentEvent.value = {
      id: `event_${Date.now()}`,
      ...eventData
    }
    
    eventData.effect()
    
    eventTimeoutId = window.setTimeout(() => {
      currentEvent.value = null
      eventTimeoutId = null
    }, eventData.duration)
  }
  
  function clearEventTimeout() {
    if (eventTimeoutId) {
      clearTimeout(eventTimeoutId)
      eventTimeoutId = null
    }
  }
  
  function triggerWatcherTurn() {
    if (watcherState.value !== 'not_watching') return
    
    playSoundEffect('warning')
    watcherState.value = 'turning'
    watchBarProgress.value = 0
    
    const turnDuration = 5000 + Math.random() * 2000
    const startTime = performance.now()
    
    const turnAnimation = (currentTime: number) => {
      if (gameState.value !== 'playing') return
      
      const elapsed = currentTime - startTime
      const progress = Math.min(1, elapsed / turnDuration)
      watchBarProgress.value = progress
      
      if (progress < 0.25) {
        watcherState.value = 'turning'
      } else if (progress < 0.75) {
        if (watcherState.value !== 'watching') {
          playSoundEffect('danger')
        }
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
      difficulty.value = 1 + Math.floor(gameTime.value / 60) * 0.3
      
      if (playerState.value === 'playing') {
        increaseAlert(gameConfig.alertIncreaseRate * deltaTime)
      } else {
        decreaseAlert(gameConfig.alertDecreaseRate * deltaTime)
      }
      
      if (watcherState.value === 'not_watching') {
        const turnChance = gameConfig.watcherTurnChance * difficulty.value * deltaTime * 60
        if (Math.random() < turnChance) {
          triggerWatcherTurn()
        }
        
        const eventChance = 0.0005 * difficulty.value * deltaTime * 60
        if (Math.random() < eventChance) {
          triggerRandomEvent()
        }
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
  
  function playSound(type: SoundType) {
    playSoundEffect(type)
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
    triggerRandomEvent,
    restartGame,
    playSound
  }
})

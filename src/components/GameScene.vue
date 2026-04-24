<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'
import * as PIXI from 'pixi.js'

const gameStore = useGameStore()

const containerRef = ref<HTMLElement | null>(null)
let app: PIXI.Application | null = null
let background: PIXI.Sprite | null = null
let desk: PIXI.Graphics | null = null
let notebook: PIXI.Graphics | null = null
let playerCharacter: PIXI.Graphics | null = null
let watcherCharacter: PIXI.Graphics | null = null
let watcherText: PIXI.Text | null = null
let playHint: PIXI.Text | null = null

const playerState = computed(() => gameStore.playerState)
const watcherState = computed(() => gameStore.watcherState)
const score = computed(() => gameStore.score)

function initPixi() {
  if (!containerRef.value) return
  
  app = new PIXI.Application({
    width: containerRef.value.clientWidth,
    height: containerRef.value.clientHeight,
    background: 0x87CEEB,
    antialias: true,
    resizeTo: containerRef.value
  })
  
  containerRef.value.appendChild(app.view as unknown as HTMLElement)
  
  createScene()
}

function createScene() {
  if (!app) return
  
  desk = new PIXI.Graphics()
  desk.beginFill(0x8B4513)
  desk.drawRect(100, app.screen.height - 150, app.screen.width - 200, 100)
  desk.endFill()
  app.stage.addChild(desk)
  
  notebook = new PIXI.Graphics()
  notebook.beginFill(0xFFFFF0)
  notebook.drawRect(
    app.screen.width / 2 - 150,
    app.screen.height - 280,
    300,
    180
  )
  notebook.endFill()
  
  const notebookBorder = new PIXI.Graphics()
  notebookBorder.lineStyle(2, 0x333333)
  notebookBorder.drawRect(
    app.screen.width / 2 - 150,
    app.screen.height - 280,
    300,
    180
  )
  app.stage.addChild(notebook)
  app.stage.addChild(notebookBorder)
  
  for (let i = 0; i < 8; i++) {
    const line = new PIXI.Graphics()
    line.lineStyle(1, 0xCCCCCC)
    line.moveTo(app.screen.width / 2 - 140, app.screen.height - 260 + i * 20)
    line.lineTo(app.screen.width / 2 + 140, app.screen.height - 260 + i * 20)
    app.stage.addChild(line)
  }
  
  createPlayerCharacter()
  createWatcherCharacter()
  createPlayHint()
}

function createPlayerCharacter() {
  if (!app) return
  
  playerCharacter = new PIXI.Graphics()
  
  const head = new PIXI.Graphics()
  head.beginFill(0xFFDBAC)
  head.drawCircle(app.screen.width / 2, app.screen.height - 350, 40)
  head.endFill()
  playerCharacter.addChild(head)
  
  const hair = new PIXI.Graphics()
  hair.beginFill(0x4A3728)
  hair.arc(app.screen.width / 2, app.screen.height - 370, 42, Math.PI, 0)
  hair.lineTo(app.screen.width / 2 + 42, app.screen.height - 350)
  hair.endFill()
  playerCharacter.addChild(hair)
  
  const eyes = new PIXI.Graphics()
  eyes.beginFill(0x000000)
  eyes.drawCircle(app.screen.width / 2 - 15, app.screen.height - 355, 5)
  eyes.drawCircle(app.screen.width / 2 + 15, app.screen.height - 355, 5)
  eyes.endFill()
  playerCharacter.addChild(eyes)
  
  const body = new PIXI.Graphics()
  body.beginFill(0x4169E1)
  body.drawRect(app.screen.width / 2 - 35, app.screen.height - 310, 70, 80)
  body.endFill()
  playerCharacter.addChild(body)
  
  app.stage.addChild(playerCharacter)
}

function createWatcherCharacter() {
  if (!app) return
  
  watcherCharacter = new PIXI.Graphics()
  
  const body = new PIXI.Graphics()
  body.beginFill(0x808080)
  body.drawRect(app.screen.width / 2 - 40, 100, 80, 120)
  body.endFill()
  watcherCharacter.addChild(body)
  
  const head = new PIXI.Graphics()
  head.beginFill(0xFFDBAC)
  head.drawCircle(app.screen.width / 2, 70, 35)
  head.endFill()
  watcherCharacter.addChild(head)
  
  const hair = new PIXI.Graphics()
  hair.beginFill(0x654321)
  hair.drawRect(app.screen.width / 2 - 35, 35, 70, 40)
  hair.endFill()
  watcherCharacter.addChild(hair)
  
  const glasses = new PIXI.Graphics()
  glasses.lineStyle(3, 0x333333)
  glasses.drawCircle(app.screen.width / 2 - 12, 70, 12)
  glasses.drawCircle(app.screen.width / 2 + 12, 70, 12)
  glasses.moveTo(app.screen.width / 2, 70)
  glasses.lineTo(app.screen.width / 2 - 12, 70)
  watcherCharacter.addChild(glasses)
  
  watcherText = new PIXI.Text('正在认真备课...', {
    fontFamily: 'Microsoft YaHei',
    fontSize: 18,
    fill: 0x333333,
    align: 'center'
  })
  watcherText.anchor.set(0.5)
  watcherText.x = app.screen.width / 2
  watcherText.y = 240
  watcherCharacter.addChild(watcherText)
  
  app.stage.addChild(watcherCharacter)
}

function createPlayHint() {
  if (!app) return
  
  playHint = new PIXI.Text('按住鼠标或空格键开始摸鱼！', {
    fontFamily: 'Microsoft YaHei',
    fontSize: 24,
    fill: 0xFFFFFF,
    stroke: 0x333333,
    strokeThickness: 4,
    align: 'center'
  })
  playHint.anchor.set(0.5)
  playHint.x = app.screen.width / 2
  playHint.y = app.screen.height - 50
  app.stage.addChild(playHint)
}

function updatePlayerState(isPlaying: boolean) {
  if (!playerCharacter || !notebook || !app) return
  
  if (isPlaying) {
    notebook.visible = false
    playerCharacter.alpha = 0.3
    
    const playText = new PIXI.Text('🎮 摸鱼中...', {
      fontFamily: 'Microsoft YaHei',
      fontSize: 32,
      fill: 0xFFD700,
      stroke: 0x333333,
      strokeThickness: 4,
      align: 'center'
    })
    playText.anchor.set(0.5)
    playText.x = app.screen.width / 2
    playText.y = app.screen.height - 320
    playText.name = 'playText'
    
    const existingText = app.stage.getChildByName('playText')
    if (existingText) {
      app.stage.removeChild(existingText)
    }
    app.stage.addChild(playText)
  } else {
    notebook.visible = true
    playerCharacter.alpha = 1
    
    const playText = app.stage.getChildByName('playText')
    if (playText) {
      app.stage.removeChild(playText)
    }
  }
}

function updateWatcherState(state: string) {
  if (!watcherCharacter || !watcherText || !app) return
  
  switch (state) {
    case 'not_watching':
      watcherCharacter.rotation = 0
      watcherText.text = '正在认真备课...'
      watcherText.style.fill = 0x333333
      break
    case 'turning':
      watcherText.text = '⚠️ 老师/家长正在回头！'
      watcherText.style.fill = 0xFF6347
      watcherCharacter.rotation = 0
      break
    case 'watching':
      watcherCharacter.rotation = Math.PI
      watcherText.text = '👀 正在观察你！'
      watcherText.style.fill = 0xFF0000
      break
  }
}

watch(playerState, (newState) => {
  updatePlayerState(newState === 'playing')
})

watch(watcherState, (newState) => {
  updateWatcherState(newState)
})

function handleMouseDown() {
  gameStore.startPlaying()
}

function handleMouseUp() {
  gameStore.stopPlaying()
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.code === 'Space') {
    e.preventDefault()
    gameStore.startPlaying()
  }
}

function handleKeyUp(e: KeyboardEvent) {
  if (e.code === 'Space') {
    gameStore.stopPlaying()
  }
}

onMounted(() => {
  initPixi()
  
  window.addEventListener('mousedown', handleMouseDown)
  window.addEventListener('mouseup', handleMouseUp)
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)
})

onUnmounted(() => {
  if (app) {
    app.destroy(true)
    app = null
  }
  
  window.removeEventListener('mousedown', handleMouseDown)
  window.removeEventListener('mouseup', handleMouseUp)
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)
})
</script>

<template>
  <div ref="containerRef" class="game-scene"></div>
</template>

<style scoped>
.game-scene {
  width: 100%;
  height: 100%;
  position: relative;
}
</style>

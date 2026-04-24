<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'

const gameStore = useGameStore()

const score = computed(() => gameStore.score)
const alertValue = computed(() => gameStore.alertValue)
const maxAlertValue = computed(() => gameStore.gameConfig.maxAlertValue)
const watchBarProgress = computed(() => gameStore.watchBarProgress)
const watcherState = computed(() => gameStore.watcherState)
const playerState = computed(() => gameStore.playerState)
const gameTime = computed(() => Math.floor(gameStore.gameTime))

const alertPercentage = computed(() => {
  return (alertValue.value / maxAlertValue.value) * 100
})

const alertColor = computed(() => {
  if (alertPercentage.value < 30) return '#4CAF50'
  if (alertPercentage.value < 60) return '#FFC107'
  if (alertPercentage.value < 80) return '#FF9800'
  return '#F44336'
})

const watchBarColor = computed(() => {
  if (watcherState.value === 'watching') return '#F44336'
  if (watcherState.value === 'turning') return '#FF9800'
  return '#9E9E9E'
})

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}
</script>

<template>
  <div class="status-bar">
    <div class="status-section">
      <div class="status-item">
        <span class="status-label">⏱️ 时间</span>
        <span class="status-value">{{ formatTime(gameTime) }}</span>
      </div>
      <div class="status-item">
        <span class="status-label">⭐ 分数</span>
        <span class="status-value score">{{ score }}</span>
      </div>
    </div>
    
    <div class="bars-section">
      <div class="bar-container">
        <div class="bar-label">
          <span>😰 警戒值</span>
          <span class="bar-value">{{ Math.round(alertValue) }}/{{ maxAlertValue }}</span>
        </div>
        <div class="bar-background">
          <div 
            class="bar-fill alert-bar"
            :style="{ 
              width: alertPercentage + '%',
              backgroundColor: alertColor
            }"
          ></div>
        </div>
      </div>
      
      <div class="bar-container">
        <div class="bar-label">
          <span>
            <span v-if="watcherState === 'not_watching'">😊 安全</span>
            <span v-else-if="watcherState === 'turning'">⚠️ 注意！</span>
            <span v-else>👀 危险！</span>
          </span>
          <span class="bar-value">观察条</span>
        </div>
        <div class="bar-background">
          <div 
            class="bar-fill watch-bar"
            :class="{ 'pulse-bar': watcherState !== 'not_watching' }"
            :style="{ 
              width: watchBarProgress * 100 + '%',
              backgroundColor: watchBarColor
            }"
          ></div>
        </div>
      </div>
    </div>
    
    <div class="state-indicator">
      <div 
        class="state-badge"
        :class="{ 
          'studying': playerState === 'studying',
          'playing': playerState === 'playing'
        }"
      >
        <span v-if="playerState === 'studying'">📚 认真学习中</span>
        <span v-else>🎮 偷偷玩耍中</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.status-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0.3) 100%);
  padding: 15px 20px;
  backdrop-filter: blur(10px);
}

.status-section {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: white;
  font-size: 16px;
}

.status-label {
  opacity: 0.8;
}

.status-value {
  font-weight: bold;
  font-size: 18px;
}

.status-value.score {
  color: #FFD700;
  text-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
}

.bars-section {
  display: flex;
  gap: 30px;
}

.bar-container {
  flex: 1;
}

.bar-label {
  display: flex;
  justify-content: space-between;
  color: white;
  font-size: 14px;
  margin-bottom: 5px;
}

.bar-value {
  opacity: 0.7;
}

.bar-background {
  height: 20px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  overflow: hidden;
  position: relative;
}

.bar-fill {
  height: 100%;
  border-radius: 10px;
  transition: width 0.1s ease, background-color 0.3s ease;
}

.alert-bar {
  box-shadow: 0 0 10px currentColor;
}

.watch-bar {
  box-shadow: 0 0 10px currentColor;
}

.pulse-bar {
  animation: barPulse 0.5s ease-in-out infinite;
}

@keyframes barPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.state-indicator {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.state-badge {
  padding: 8px 20px;
  border-radius: 20px;
  font-weight: bold;
  font-size: 16px;
  transition: all 0.3s ease;
}

.state-badge.studying {
  background: linear-gradient(135deg, #4CAF50, #45a049);
  color: white;
  box-shadow: 0 4px 15px rgba(76, 175, 80, 0.4);
}

.state-badge.playing {
  background: linear-gradient(135deg, #FF9800, #F57C00);
  color: white;
  animation: playingPulse 1s ease-in-out infinite;
  box-shadow: 0 4px 15px rgba(255, 152, 0, 0.4);
}

@keyframes playingPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}
</style>

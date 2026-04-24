<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useGameStore } from '../stores/gameStore'

const gameStore = useGameStore()

const finalScore = computed(() => gameStore.score)
const gameTime = computed(() => Math.floor(gameStore.gameTime))

const getScoreRank = (score: number) => {
  if (score >= 500) return { title: '摸鱼大师', emoji: '🏆', color: '#FFD700' }
  if (score >= 300) return { title: '摸鱼专家', emoji: '🥇', color: '#FFA500' }
  if (score >= 150) return { title: '摸鱼达人', emoji: '🥈', color: '#C0C0C0' }
  if (score >= 50) return { title: '初级摸鱼者', emoji: '🥉', color: '#CD7F32' }
  return { title: '新手上路', emoji: '🐣', color: '#9E9E9E' }
}

const rankInfo = computed(() => getScoreRank(finalScore.value))

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}分${secs}秒`
}

function restartGame() {
  gameStore.restartGame()
}

function goToStart() {
  gameStore.gameState = 'idle'
}

function playSound(type: string) {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)
    
    if (type === 'click') {
      oscillator.frequency.value = 800
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)
      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.1)
    }
  } catch (e) {
    console.log('Audio not supported')
  }
}
</script>

<template>
  <div class="game-over-overlay fade-in">
    <div class="game-over-container slide-up">
      <div class="result-header">
        <div class="failure-icon">😱</div>
        <h1 class="title">被发现了！</h1>
        <p class="subtitle">你摸鱼的时候被老师/家长当场抓获...</p>
      </div>
      
      <div class="result-stats">
        <div class="stat-card">
          <div class="stat-label">最终得分</div>
          <div class="stat-value score">{{ finalScore }}</div>
        </div>
        
        <div class="stat-card">
          <div class="stat-label">存活时间</div>
          <div class="stat-value">{{ formatTime(gameTime) }}</div>
        </div>
        
        <div class="rank-card" :style="{ borderColor: rankInfo.color }">
          <div class="rank-emoji">{{ rankInfo.emoji }}</div>
          <div class="rank-title" :style="{ color: rankInfo.color }">{{ rankInfo.title }}</div>
        </div>
      </div>
      
      <div class="result-message">
        <p v-if="finalScore >= 500">
          🎉 太厉害了！你是真正的摸鱼大师！即使被发现了，你的摸鱼技巧已经炉火纯青！
        </p>
        <p v-else-if="finalScore >= 300">
          👍 不错哦！你展现了出色的摸鱼天赋，下次一定能坚持更久！
        </p>
        <p v-else-if="finalScore >= 100">
          😊 还可以！摸鱼之路漫漫，继续努力提高你的反应速度！
        </p>
        <p v-else>
          💪 再接再厉！摸鱼是一门艺术，需要不断练习才能掌握！
        </p>
      </div>
      
      <div class="action-buttons">
        <button class="btn primary" @click="restartGame">
          🔄 再来一局
        </button>
        <button class="btn secondary" @click="goToStart">
          🏠 返回主页
        </button>
      </div>
      
      <div class="tips-section">
        <h3 class="tips-title">💡 摸鱼小技巧</h3>
        <ul class="tips-list">
          <li>时刻注意观察条的变化</li>
          <li>老师/家长回头时立即停止摸鱼</li>
          <li>快速完成小游戏获得更多分数</li>
          <li>不要贪心，见好就收！</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-over-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(139, 0, 0, 0.9) 0%, rgba(255, 107, 107, 0.9) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  overflow-y: auto;
  padding: 20px;
}

.game-over-container {
  background: white;
  border-radius: 20px;
  padding: 30px;
  width: 100%;
  max-width: 500px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.result-header {
  margin-bottom: 25px;
}

.failure-icon {
  font-size: 4rem;
  margin-bottom: 10px;
  animation: shake 0.5s ease-in-out;
}

.title {
  font-size: 2rem;
  color: #D32F2F;
  margin: 0 0 10px 0;
}

.subtitle {
  color: #666;
  font-size: 1rem;
  margin: 0;
}

.result-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-bottom: 20px;
}

.stat-card {
  background: linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 100%);
  border-radius: 12px;
  padding: 15px;
}

.stat-label {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 5px;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #333;
}

.stat-value.score {
  color: #FFD700;
  text-shadow: 0 0 10px rgba(255, 215, 0, 0.3);
}

.rank-card {
  grid-column: span 2;
  background: linear-gradient(135deg, #FFF9C4 0%, #FFF59D 100%);
  border: 3px solid;
  border-radius: 12px;
  padding: 15px;
}

.rank-emoji {
  font-size: 2.5rem;
  margin-bottom: 5px;
}

.rank-title {
  font-size: 1.2rem;
  font-weight: bold;
}

.result-message {
  background: #f5f5f5;
  border-radius: 12px;
  padding: 15px;
  margin-bottom: 20px;
  color: #666;
  line-height: 1.6;
}

.action-buttons {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.btn {
  flex: 1;
  padding: 15px 20px;
  font-size: 1rem;
  font-weight: bold;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.btn.primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.6);
}

.btn.secondary {
  background: linear-gradient(135deg, #e0e0e0 0%, #bdbdbd 100%);
  color: #333;
}

.btn.secondary:hover {
  transform: translateY(-2px);
  background: linear-gradient(135deg, #bdbdbd 0%, #9e9e9e 100%);
}

.tips-section {
  background: #FFF3E0;
  border-radius: 12px;
  padding: 15px;
  text-align: left;
}

.tips-title {
  color: #E65100;
  font-size: 1rem;
  margin: 0 0 10px 0;
}

.tips-list {
  margin: 0;
  padding-left: 20px;
  color: #5D4037;
  font-size: 0.85rem;
  line-height: 1.5;
}

.tips-list li {
  margin-bottom: 5px;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-10px); }
  75% { transform: translateX(10px); }
}
</style>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useGameStore } from './stores/gameStore'
import GameScene from './components/GameScene.vue'
import StatusBar from './components/StatusBar.vue'
import MiniGame from './components/MiniGame.vue'
import GameOver from './components/GameOver.vue'

const gameStore = useGameStore()

const gameState = computed(() => gameStore.gameState)
const currentState = computed(() => gameStore.currentState)
</script>

<template>
  <div class="game-container">
    <StatusBar v-if="gameState !== 'ended'" />
    
    <GameScene v-if="gameState === 'playing'" />
    
    <MiniGame v-if="currentState === 'playing' && gameState === 'playing'" />
    
    <GameOver v-if="gameState === 'ended'" />
    
    <div v-if="gameState === 'idle'" class="start-screen fade-in">
      <div class="start-content">
        <h1 class="game-title">📚 摸鱼小游戏</h1>
        <p class="game-description">
          上课/写作业时，趁老师/家长不注意，偷偷玩小游戏！
          <br><br>
          <strong>玩法说明：</strong><br>
          • 按住鼠标/空格进入"偷偷玩耍"状态<br>
          • 松开后回到"认真学习"状态<br>
          • 注意观察条，当老师/家长回头时立即松开！<br>
          • 玩小游戏可以获得分数<br>
          • 被发现则游戏结束！
        </p>
        <button class="start-btn pulse" @click="gameStore.startGame()">
          开始游戏
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.start-screen {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.start-content {
  text-align: center;
  color: white;
  padding: 40px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 20px;
  backdrop-filter: blur(10px);
}

.game-title {
  font-size: 3rem;
  margin-bottom: 20px;
  text-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
}

.game-description {
  font-size: 1.1rem;
  line-height: 1.8;
  margin-bottom: 30px;
  color: #e0e0e0;
}

.start-btn {
  padding: 15px 50px;
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 5px 20px rgba(102, 126, 234, 0.5);
}

.start-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 8px 30px rgba(102, 126, 234, 0.7);
}
</style>

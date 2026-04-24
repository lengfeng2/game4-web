export type GameState = 'idle' | 'playing' | 'ended'

export type PlayerState = 'studying' | 'playing'

export type WatcherState = 'not_watching' | 'turning' | 'watching'

export type MiniGameType = 'click_star' | 'catch_fish' | 'type_letters'

export interface RandomEvent {
  id: string
  type: 'watcher_turn' | 'distraction' | 'bonus'
  message: string
  duration: number
}

export interface GameConfig {
  maxAlertValue: number
  alertIncreaseRate: number
  alertDecreaseRate: number
  watcherTurnChance: number
  miniGameScore: number
  baseGameTime: number
}

export interface MiniGameResult {
  success: boolean
  score: number
}

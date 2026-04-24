export type GameState = 'idle' | 'playing' | 'ended'

export type PlayerState = 'studying' | 'playing'

export type WatcherState = 'not_watching' | 'turning' | 'watching'

export type MiniGameType = 'click_star' | 'catch_fish' | 'type_letters'

export type RandomEventType = 'watcher_turn' | 'distraction' | 'bonus' | 'warning'

export interface RandomEvent {
  id: string
  type: RandomEventType
  message: string
  duration: number
  effect: () => void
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

export type SoundType = 
  | 'start' 
  | 'click' 
  | 'success' 
  | 'warning' 
  | 'danger'
  | 'game_over'
  | 'get_point'
  | 'switch_state'

import { useState, useCallback } from 'react'
import BreakoutGame from './components/BreakoutGame'
import './index.css'

function App() {
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(() => {
    return parseInt(localStorage.getItem('breakoutBestScore') || '0', 10)
  })
  const [level, setLevel] = useState(1)
  const [lives, setLives] = useState(3)
  const [gameState, setGameState] = useState('START') // START, PLAYING, GAMEOVER, WIN

  const handleScoreChange = useCallback((newScore) => {
    setScore(newScore)
    if (newScore > bestScore) {
      setBestScore(newScore)
      localStorage.setItem('breakoutBestScore', newScore.toString())
    }
  }, [bestScore])

  const handleLevelChange = useCallback((newLevel) => {
    setLevel(newLevel)
  }, [])

  const handleLivesChange = useCallback((newLives) => {
    setLives(newLives)
    if (newLives <= 0) {
      setGameState('GAMEOVER')
    }
  }, [])

  const startGame = () => {
    setScore(0)
    setLevel(1)
    setLives(3)
    setGameState('PLAYING')
  }

  return (
    <div className="game-layout">
      <div className="stat-bar">
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-icon">🏆</span>
            <span className="stat-label">СЧЕТ</span>
          </div>
          <span className="stat-value">{score}</span>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-icon">🌟</span>
            <span className="stat-label">ЛУЧШИЙ</span>
          </div>
          <span className="stat-value">{bestScore}</span>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-icon">⚡</span>
            <span className="stat-label">УРОВЕНЬ</span>
          </div>
          <span className="stat-value">{level}</span>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-icon">❤️</span>
            <span className="stat-label">ЖИЗНИ</span>
          </div>
          <span className="stat-value">{lives}</span>
        </div>
      </div>

      <div className="game-box">
        <BreakoutGame 
          gameState={gameState}
          setGameState={setGameState}
          onScoreChange={handleScoreChange}
          onLevelChange={handleLevelChange}
          onLivesChange={handleLivesChange}
          level={level}
          lives={lives}
        />
        
        {(gameState === 'START' || gameState === 'GAMEOVER' || gameState === 'WIN') && (
          <div className="overlay">
            <h1>
              {gameState === 'START' && 'BREAKOUT'}
              {gameState === 'GAMEOVER' && 'GAME OVER'}
              {gameState === 'WIN' && 'YOU WIN!'}
            </h1>
            {gameState !== 'START' && <p style={{fontSize: '1.5rem', margin: '0'}}>Final Score: {score}</p>}
            <button className="play-btn" onClick={startGame}>
              {gameState === 'START' ? 'START GAME' : 'RETRY'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default App

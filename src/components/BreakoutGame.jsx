import React, { useRef, useEffect, useCallback } from 'react'

const BreakoutGame = ({ 
  gameState, 
  setGameState, 
  onScoreChange, 
  onLevelChange, 
  onLivesChange,
  level,
  lives
}) => {
  const canvasRef = useRef(null)
  const requestRef = useRef(null)
  const paddleX = useRef(0)
  
  // Game Constants
  const canvasWidth = 600
  const canvasHeight = 700
  const initialPaddleWidth = 100
  const paddleHeight = 12
  const ballRadius = 7
  const brickRowCount = 4
  const brickColumnCount = 6
  const brickWidth = 85
  const brickHeight = 25
  const brickPadding = 8
  const brickOffsetTop = 60
  const brickOffsetLeft = 25
  const powerUpWidth = 25
  const powerUpHeight = 25

  // Game State Refs
  const scoreRef = useRef(0)
  const levelRef = useRef(1)
  const livesRef = useRef(3)
  const ball = useRef({ x: canvasWidth / 2, y: canvasHeight - 50, dx: 4, dy: -4 })
  const paddleWidthRef = useRef(initialPaddleWidth)
  const bricks = useRef([])
  const powerUps = useRef([])

  const initBricks = useCallback(() => {
    const newBricks = []
    for (let c = 0; c < brickColumnCount; c++) {
      newBricks[c] = []
      for (let r = 0; r < brickRowCount; r++) {
        newBricks[c][r] = { x: 0, y: 0, status: 1, color: getBrickColor(r), type: r }
      }
    }
    bricks.current = newBricks
  }, [])

  const getBrickColor = (row) => {
    const colors = ['#e11d48', '#f97316', '#fbbf24', '#22c55e']
    return colors[row] || '#3b82f6'
  }

  const spawnPowerUp = (x, y, type) => {
    // 30% chance to spawn a power-up
    if (Math.random() < 0.3) {
      const types = ['WIDER', 'LIFE', 'SLOW', 'BONUS']
      powerUps.current.push({
        x: x + brickWidth / 2 - powerUpWidth / 2,
        y: y,
        type: types[type % types.length],
        dy: 2
      })
    }
  }

  const resetBall = () => {
    ball.current = {
      x: canvasWidth / 2,
      y: canvasHeight - 50,
      dx: 3 + (levelRef.current * 0.5),
      dy: -(3 + (levelRef.current * 0.5))
    }
    paddleX.current = (canvasWidth - paddleWidthRef.current) / 2
    paddleWidthRef.current = initialPaddleWidth
    powerUps.current = []
  }

  useEffect(() => {
    if (gameState === 'PLAYING') {
      scoreRef.current = 0
      levelRef.current = level
      livesRef.current = lives
      initBricks()
      resetBall()
    }
  }, [gameState, level, lives, initBricks])

  const drawBall = (ctx) => {
    ctx.beginPath()
    ctx.arc(ball.current.x, ball.current.y, ballRadius, 0, Math.PI * 2)
    ctx.fillStyle = '#111827'
    ctx.fill()
    ctx.closePath()
  }

  const drawPaddle = (ctx) => {
    ctx.beginPath()
    ctx.roundRect(paddleX.current, canvasHeight - 40, paddleWidthRef.current, paddleHeight, 6)
    ctx.fillStyle = '#3b82f6'
    ctx.fill()
    ctx.shadowBlur = 4
    ctx.shadowColor = 'rgba(59, 130, 246, 0.4)'
    ctx.closePath()
    ctx.shadowBlur = 0
  }

  const drawBricks = (ctx) => {
    for (let c = 0; c < brickColumnCount; c++) {
      for (let r = 0; r < brickRowCount; r++) {
        if (bricks.current[c][r].status === 1) {
          const brickX = c * (brickWidth + brickPadding) + brickOffsetLeft
          const brickY = r * (brickHeight + brickPadding) + brickOffsetTop
          bricks.current[c][r].x = brickX
          bricks.current[c][r].y = brickY
          
          ctx.beginPath()
          ctx.roundRect(brickX, brickY, brickWidth, brickHeight, 4)
          ctx.fillStyle = bricks.current[c][r].color
          ctx.fill()
          ctx.closePath()
        }
      }
    }
  }

  const drawPowerUps = (ctx) => {
    powerUps.current.forEach(p => {
      ctx.beginPath()
      ctx.roundRect(p.x, p.y, powerUpWidth, powerUpHeight, 4)
      
      // Color based on type
      if (p.type === 'WIDER') ctx.fillStyle = '#3b82f6'
      else if (p.type === 'LIFE') ctx.fillStyle = '#ef4444'
      else if (p.type === 'SLOW') ctx.fillStyle = '#fbbf24'
      else ctx.fillStyle = '#22c55e'
      
      ctx.fill()
      
      // Draw icon/text
      ctx.fillStyle = 'white'
      ctx.font = 'bold 12px Arial'
      ctx.textAlign = 'center'
      let text = '?'
      if (p.type === 'WIDER') text = '↔'
      else if (p.type === 'LIFE') text = '♥'
      else if (p.type === 'SLOW') text = '🐢'
      else text = '$'
      ctx.fillText(text, p.x + powerUpWidth / 2, p.y + powerUpHeight / 2 + 5)
      
      ctx.closePath()
    })
  }

  const collisionDetection = () => {
    for (let c = 0; c < brickColumnCount; c++) {
      for (let r = 0; r < brickRowCount; r++) {
        const b = bricks.current[c][r]
        if (b.status === 1) {
          if (
            ball.current.x > b.x &&
            ball.current.x < b.x + brickWidth &&
            ball.current.y > b.y &&
            ball.current.y < b.y + brickHeight
          ) {
            ball.current.dy = -ball.current.dy
            b.status = 0
            scoreRef.current += 10
            onScoreChange(scoreRef.current)
            
            spawnPowerUp(b.x, b.y, b.type)

            if (isLevelCleared()) {
              onLevelChange(levelRef.current + 1)
              levelRef.current += 1
              initBricks()
              resetBall()
            }
          }
        }
      }
    }
  }

  const isLevelCleared = () => {
    for (let c = 0; c < brickColumnCount; c++) {
      for (let r = 0; r < brickRowCount; r++) {
        if (bricks.current[c][r].status === 1) return false
      }
    }
    return true
  }

  const movePaddle = (e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    const relativeX = e.clientX - rect.left
    if (relativeX > 0 && relativeX < canvasWidth) {
      paddleX.current = relativeX - paddleWidthRef.current / 2
    }
  }

  const update = () => {
    if (gameState !== 'PLAYING') return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvasWidth, canvasHeight)

    drawBricks(ctx)
    drawBall(ctx)
    drawPaddle(ctx)
    drawPowerUps(ctx)
    collisionDetection()

    // Update power-ups
    powerUps.current = powerUps.current.filter(p => {
      p.y += p.dy
      
      // Collision with paddle
      if (
        p.y + powerUpHeight > canvasHeight - 40 &&
        p.y < canvasHeight - 40 + paddleHeight &&
        p.x + powerUpWidth > paddleX.current &&
        p.x < paddleX.current + paddleWidthRef.current
      ) {
        // Collect power-up
        if (p.type === 'WIDER') paddleWidthRef.current = Math.min(200, paddleWidthRef.current + 40)
        else if (p.type === 'LIFE') {
          livesRef.current += 1
          onLivesChange(livesRef.current)
        }
        else if (p.type === 'SLOW') {
          ball.current.dx *= 0.8
          ball.current.dy *= 0.8
        }
        else scoreRef.current += 50
        
        onScoreChange(scoreRef.current)
        return false
      }
      
      return p.y < canvasHeight
    })

    // Wall collisions
    if (ball.current.x + ball.current.dx > canvasWidth - ballRadius || ball.current.x + ball.current.dx < ballRadius) {
      ball.current.dx = -ball.current.dx
    }
    if (ball.current.y + ball.current.dy < ballRadius) {
      ball.current.dy = -ball.current.dy
    } else if (ball.current.y + ball.current.dy > canvasHeight - ballRadius - 40) {
      // Paddle collision
      if (ball.current.x > paddleX.current && ball.current.x < paddleX.current + paddleWidthRef.current) {
        const hitPoint = (ball.current.x - (paddleX.current + paddleWidthRef.current / 2)) / (paddleWidthRef.current / 2)
        ball.current.dx = hitPoint * 5
        ball.current.dy = -Math.abs(ball.current.dy)
      } else if (ball.current.y + ball.current.dy > canvasHeight - ballRadius) {
        livesRef.current -= 1
        onLivesChange(livesRef.current)
        if (livesRef.current <= 0) {
          setGameState('GAMEOVER')
        } else {
          resetBall()
        }
      }
    }

    ball.current.x += ball.current.dx
    ball.current.y += ball.current.dy

    requestRef.current = requestAnimationFrame(update)
  }

  useEffect(() => {
    if (gameState === 'PLAYING') {
      requestRef.current = requestAnimationFrame(update)
    }
    return () => cancelAnimationFrame(requestRef.current)
  }, [gameState])

  return (
    <canvas
      ref={canvasRef}
      width={canvasWidth}
      height={canvasHeight}
      onMouseMove={movePaddle}
      onTouchMove={(e) => movePaddle(e.touches[0])}
    />
  )
}

export default BreakoutGame

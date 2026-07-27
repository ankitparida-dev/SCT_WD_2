import React, { useState, useEffect, useRef } from 'react'
import '../styles/Stopwatch.css'

const Stopwatch = () => {
  const [time, setTime] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [laps, setLaps] = useState([])
  const [hoveredButton, setHoveredButton] = useState(null)
  const intervalRef = useRef(null)

  // Format time display
  const formatTime = (timeInSeconds) => {
    const hours = Math.floor(timeInSeconds / 3600)
    const minutes = Math.floor((timeInSeconds % 3600) / 60)
    const seconds = Math.floor(timeInSeconds % 60)
    const milliseconds = Math.floor((timeInSeconds % 1) * 100)
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`
  }

  const startTimer = () => {
    if (!isRunning) {
      setIsRunning(true)
      intervalRef.current = setInterval(() => {
        setTime(prevTime => prevTime + 0.01)
      }, 10)
    }
  }

  const pauseTimer = () => {
    if (isRunning) {
      setIsRunning(false)
      clearInterval(intervalRef.current)
    }
  }

  const resetTimer = () => {
    setIsRunning(false)
    clearInterval(intervalRef.current)
    setTime(0)
    setLaps([])
  }

  const recordLap = () => {
    if (isRunning) {
      const currentLapTime = formatTime(time)
      const lapNumber = laps.length + 1
      const previousLapTime = laps.length > 0 ? laps[0].rawTime : 0
      const lapDifference = time - previousLapTime
      
      const newLap = {
        id: Date.now(),
        number: lapNumber,
        time: currentLapTime,
        rawTime: time,
        difference: formatTime(lapDifference)
      }
      
      setLaps([newLap, ...laps])
      
      // Terminal flash effect
      const container = document.querySelector('.glass-card')
      if (container) {
        container.classList.add('terminal-flash')
        setTimeout(() => container.classList.remove('terminal-flash'), 300)
      }
    }
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.code === 'Space') {
        e.preventDefault()
        if (isRunning) pauseTimer()
        else startTimer()
      } else if (e.code === 'KeyR') {
        resetTimer()
      } else if (e.code === 'KeyL') {
        recordLap()
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [isRunning, time])

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  return (
    <div className="stopwatch-container">
      {/* Matrix Binary Rain Background */}
      <canvas id="matrixCanvas" className="matrix-bg"></canvas>
      
      {/* Terminal Grid Overlay */}
      <div className="grid-overlay"></div>

      {/* Main Glass Card */}
      <div className="glass-card terminal-theme">
        {/* Scanline Effect */}
        <div className="scanline"></div>
        
        {/* Terminal Header */}
        <div className="terminal-header">
          <div className="terminal-dots">
            <span className="dot red"></span>
            <span className="dot yellow"></span>
            <span className="dot green"></span>
          </div>
          <div className="terminal-title">
            <i className="fas fa-terminal"></i>
            <span>stopwatch@coder:~$</span>
          </div>
          <div className="terminal-status">
            <span className="status-led"></span>
            <span>{isRunning ? 'RUNNING' : 'IDLE'}</span>
          </div>
        </div>

        {/* Time Display - Terminal Style */}
        <div className="time-terminal">
          <div className="terminal-prompt">
            <span className="prompt-sign">$</span>
            <span className="prompt-command">./stopwatch --current-time</span>
          </div>
          
          <div className="time-wrapper">
            <div className="time-display">
              <span className="time-label">TIME</span>
              <div className="time-value">
                <span className="time">{formatTime(time)}</span>
                <span className="cursor-blink">_</span>
              </div>
            </div>
            
            {/* ASCII Art Progress Bar */}
            <div className="ascii-progress">
              <span className="progress-label">[PROGRESS]</span>
              <div className="progress-bar-container">
                <div className="progress-bar" style={{ width: `${(time % 60) / 60 * 100}%` }}>
                  <span className="progress-fill">{'█'.repeat(Math.floor((time % 60) / 60 * 20))}</span>
                </div>
                <span className="progress-empty">{'░'.repeat(20 - Math.floor((time % 60) / 60 * 20))}</span>
              </div>
              <span className="progress-percent">{Math.floor((time % 60) / 60 * 100)}%</span>
            </div>
          </div>
        </div>

        {/* Control Buttons - Code Editor Style */}
        <div className="controls-wrapper">
          <div className="button-group">
            {!isRunning ? (
              <button 
                className={`terminal-btn start-btn ${hoveredButton === 'start' ? 'hovered' : ''}`}
                onClick={startTimer}
                onMouseEnter={() => setHoveredButton('start')}
                onMouseLeave={() => setHoveredButton(null)}
              >
                <i className="fas fa-play"></i>
                <span>[ start ]</span>
                <div className="btn-glitch"></div>
              </button>
            ) : (
              <button 
                className={`terminal-btn pause-btn ${hoveredButton === 'pause' ? 'hovered' : ''}`}
                onClick={pauseTimer}
                onMouseEnter={() => setHoveredButton('pause')}
                onMouseLeave={() => setHoveredButton(null)}
              >
                <i className="fas fa-pause"></i>
                <span>[ pause ]</span>
                <div className="btn-glitch"></div>
              </button>
            )}
            
            <button 
              className={`terminal-btn lap-btn ${hoveredButton === 'lap' ? 'hovered' : ''} ${!isRunning ? 'disabled' : ''}`}
              onClick={recordLap}
              disabled={!isRunning}
              onMouseEnter={() => setHoveredButton('lap')}
              onMouseLeave={() => setHoveredButton(null)}
            >
              <i className="fas fa-flag-checkered"></i>
              <span>[ lap ]</span>
              <div className="btn-glitch"></div>
            </button>
            
            <button 
              className={`terminal-btn reset-btn ${hoveredButton === 'reset' ? 'hovered' : ''}`}
              onClick={resetTimer}
              onMouseEnter={() => setHoveredButton('reset')}
              onMouseLeave={() => setHoveredButton(null)}
            >
              <i className="fas fa-sync-alt"></i>
              <span>[ reset ]</span>
              <div className="btn-glitch"></div>
            </button>
          </div>

          {/* Keyboard Shortcuts - Terminal Style */}
          <div className="shortcuts-terminal">
            <div className="shortcut-line">
              <span className="comment">// Keyboard Shortcuts</span>
            </div>
            <div className="shortcuts-grid">
              <div className="shortcut-item">
                <kbd>SPACE</kbd>
                <span>=</span>
                <code>start/pause()</code>
              </div>
              <div className="shortcut-item">
                <kbd>L</kbd>
                <span>=</span>
                <code>lap.record()</code>
              </div>
              <div className="shortcut-item">
                <kbd>R</kbd>
                <span>=</span>
                <code>system.reset()</code>
              </div>
            </div>
          </div>
        </div>

        {/* Lap Section - Console Log Style */}
        <div className="laps-terminal">
          <div className="laps-header-terminal">
            <div className="header-left">
              <i className="fas fa-database"></i>
              <h3>lap_history.log</h3>
              <span className="lap-count">[{laps.length} entries]</span>
            </div>
            {laps.length > 0 && (
              <button className="clear-terminal" onClick={() => setLaps([])}>
                <i className="fas fa-trash-alt"></i>
                clear
              </button>
            )}
          </div>

          <div className="laps-console">
            {laps.length === 0 ? (
              <div className="empty-terminal">
                <div className="ascii-icon">
                  {`
┌─────────────────────────────────────┐
│                                     │
│      No lap records found...        │
│                                     │
│      Run './stopwatch --lap'        │
│      to start tracking laps         │
│                                     │
└─────────────────────────────────────┘
                  `}
                </div>
              </div>
            ) : (
              <>
                <div className="console-header">
                  <span>LAP</span>
                  <span>TIMESTAMP</span>
                  <span>SPLIT</span>
                  <span>ACTION</span>
                </div>
                {laps.map((lap, index) => (
                  <div key={lap.id} className="console-line" style={{ animationDelay: `${index * 0.03}s` }}>
                    <span className="line-number">{lap.number.toString().padStart(3, '0')}</span>
                    <span className="line-time">{lap.time}</span>
                    <span className="line-split">
                      {lap.number === 1 ? '>>> START <<<' : `+${lap.difference}`}
                    </span>
                    <span className="line-action">
                      <button 
                        className="delete-line"
                        onClick={() => setLaps(laps.filter(l => l.id !== lap.id))}
                      >
                        <i className="fas fa-times-circle"></i>
                      </button>
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>

          {/* Performance Stats */}
          {laps.length > 0 && (
            <div className="performance-stats">
              <div className="stat-line">
                <span className="stat-key">[SYSTEM]</span>
                <span>Total Laps: {laps.length}</span>
                <span>Active: {isRunning ? 'RUNNING' : 'STOPPED'}</span>
                <span>Uptime: {formatTime(time)}</span>
              </div>
              <div className="stat-line success">
                <span className="stat-key">[INFO]</span>
                <span>✓ Lap tracking active</span>
                <span>✓ Real-time updates</span>
                <span>✓ Keyboard shortcuts enabled</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="terminal-footer">
          <span>© 2026 CoderStopwatch </span>
          <span className="footer-git">
            <i className="fab fa-github"></i> github.com/ankitparida-dev/Stopwatch.git
          </span>
        </div>
      </div>
    </div>
  )
}

export default Stopwatch
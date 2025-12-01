import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

export default function SettingsPanel({ status, connectionState, onStart, onStop }) {
  const [intervalMs, setIntervalMs] = useState(status.intervalMs || 50);
  const [includeHrv, setIncludeHrv] = useState(status.includeHrv ?? true);

  useEffect(() => {
    setIntervalMs(status.intervalMs || 50);
    setIncludeHrv(status.includeHrv ?? true);
  }, [status.intervalMs, status.includeHrv]);

  const handleStart = () => {
    onStart({ intervalMs, includeHrv });
  };

  return (
    <div className="card">
      <div className="slider-row" style={{ marginBottom: '0.5rem' }}>
        <div>
          <h2 style={{ margin: 0 }}>Stream Controls</h2>
          <p style={{ margin: 0, color: '#94a3b8' }}>Configure cadence and HRV fusion</p>
        </div>
        <span className="status-pill">
          {connectionState === 'connected' ? '● Live' : '○ Offline'}
        </span>
      </div>
      <div className="settings-grid">
        <div className="slider-row">
          <div>
            <h4 style={{ margin: '0 0 0.4rem' }}>Interval (ms)</h4>
            <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
              Controls how often synthetic readings are generated.
            </p>
          </div>
          <strong>{intervalMs} ms</strong>
        </div>
        <input
          type="range"
          min="20"
          max="200"
          step="5"
          value={intervalMs}
          onChange={(event) => setIntervalMs(Number(event.target.value))}
        />
        <label className="toggle toggle-row">
          <input type="checkbox" checked={includeHrv} onChange={(event) => setIncludeHrv(event.target.checked)} />
          <span className="toggle-switch" />
          <span>
            <strong>Include HRV</strong>
            <br />
            <small style={{ color: '#94a3b8' }}>Attach synthetic HRV metrics to stream</small>
          </span>
        </label>
        <div className="slider-row">
          <button className={clsx('primary')} onClick={handleStart} disabled={!['connected'].includes(connectionState)}>
            {status.running ? 'Restart Stream' : 'Start Stream'}
          </button>
          <button className={clsx('secondary')} onClick={onStop} disabled={!status.running}>
            Stop Stream
          </button>
        </div>
      </div>
    </div>
  );
}

SettingsPanel.propTypes = {
  status: PropTypes.shape({
    running: PropTypes.bool,
    intervalMs: PropTypes.number,
    includeHrv: PropTypes.bool
  }).isRequired,
  connectionState: PropTypes.string.isRequired,
  onStart: PropTypes.func.isRequired,
  onStop: PropTypes.func.isRequired
};

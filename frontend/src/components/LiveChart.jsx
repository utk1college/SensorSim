import PropTypes from 'prop-types';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

const timestampFormatter = (value) => {
  const date = new Date(value);
  return `${date.toLocaleTimeString('en-US', { hour12: false })}.${date
    .getMilliseconds()
    .toString()
    .padStart(3, '0')}`;
};

const tooltipFormatter = (value, name) => {
  return [value, name.toUpperCase()];
};

export default function LiveChart({ data, showHrv, mode }) {
  return (
    <div className="card chart-card">
      <div className="slider-row" style={{ marginBottom: '1rem' }}>
        <div>
          <h2 style={{ margin: 0 }}>Live Accelerometer Stream</h2>
          <p style={{ margin: 0, color: '#94a3b8' }}>
            Mode: <strong style={{ color: '#22d3ee' }}>{mode || 'Resting'}</strong> · Rendering {Math.min(data.length, 600)} packets with millisecond precision
          </p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            dataKey="timestamp"
            tickFormatter={timestampFormatter}
            stroke="#94a3b8"
            tick={{ fontSize: 12 }}
          />
          <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} domain={[-2, 2]} allowDecimals />
          <YAxis
            yAxisId="hrv"
            orientation="right"
            tick={{ fontSize: 12 }}
            stroke="#34d399"
            domain={['auto', 'auto']}
            hide={!showHrv}
          />
          <Tooltip
            labelFormatter={timestampFormatter}
            formatter={tooltipFormatter}
            contentStyle={{ background: '#0f172a', borderRadius: 12, borderColor: '#1e293b' }}
          />
          <Legend wrapperStyle={{ color: '#e2e8f0' }} />
          <Line type="monotone" dataKey="x" stroke="#38bdf8" dot={false} strokeWidth={2} />
          <Line type="monotone" dataKey="y" stroke="#c084fc" dot={false} strokeWidth={2} />
          <Line type="monotone" dataKey="z" stroke="#f87171" dot={false} strokeWidth={2} />
          {showHrv ? (
            <Line
              type="monotone"
              dataKey="hrv"
              stroke="#34d399"
              dot={false}
              strokeWidth={2}
              yAxisId="hrv"
            />
          ) : null}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

LiveChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      timestamp: PropTypes.number.isRequired,
      x: PropTypes.number.isRequired,
      y: PropTypes.number.isRequired,
      z: PropTypes.number.isRequired,
      hrv: PropTypes.number
    })
  ).isRequired,
  showHrv: PropTypes.bool,
  mode: PropTypes.string
};

LiveChart.defaultProps = {
  showHrv: false,
  mode: 'Resting'
};

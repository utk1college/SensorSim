import PropTypes from 'prop-types';
import clsx from 'clsx';

export default function MetricCard({ label, value, unit, accent }) {
  return (
    <div className={clsx('card')} style={{ borderColor: accent }}>
      <div className="metric-value" style={{ color: accent }}>
        {value}
        {unit && <span style={{ fontSize: '1rem', marginLeft: '0.25rem' }}>{unit}</span>}
      </div>
      <div className="metric-label">{label}</div>
    </div>
  );
}

MetricCard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  unit: PropTypes.string,
  accent: PropTypes.string
};

MetricCard.defaultProps = {
  unit: '',
  accent: '#38bdf8'
};

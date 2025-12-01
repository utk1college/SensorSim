import LiveChart from './components/LiveChart.jsx';
import MetricCard from './components/MetricCard.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';
import { useSensorStream } from './hooks/useSensorStream.js';

const formatAxis = (value) => (value !== undefined ? value.toFixed(3) : '--');

export default function App() {
	const { readings, status, connectionState, startStream, stopStream } = useSensorStream();
	const latest = readings.length ? readings[readings.length - 1] : undefined;

	return (
		<div className="app-shell">
			<header>
				<h1>SensorSim Dashboard</h1>
				<p>Real-time synthetic accelerometer + HRV feed with millisecond granularity.</p>
			</header>

			<SettingsPanel
				status={status}
				connectionState={connectionState}
				onStart={startStream}
				onStop={stopStream}
			/>

			<section className="metrics">
				<MetricCard label="Axis X" value={formatAxis(latest?.x)} accent="#38bdf8" />
				<MetricCard label="Axis Y" value={formatAxis(latest?.y)} accent="#c084fc" />
				<MetricCard label="Axis Z" value={formatAxis(latest?.z)} accent="#f87171" />
				<MetricCard
					label="HRV"
					value={latest?.hrv ? latest.hrv.toFixed(2) : '--'}
					unit={latest?.hrv ? 'ms' : ''}
					accent="#34d399"
				/>
			</section>

			<LiveChart data={readings} showHrv={status.includeHrv} mode={status.mode} />
		</div>
	);
}

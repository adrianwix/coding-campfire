import { Link } from 'react-router';

export function NotFound() {
	return (
		<main style={{ padding: '2rem 1rem', font: '16px/1.5 system-ui, sans-serif' }}>
			<h1>Not found</h1>
			<Link to="/">All projects</Link>
		</main>
	);
}

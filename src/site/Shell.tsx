import { Link, Outlet, useLocation } from 'react-router';

/**
 * Shared shell. Project routes keep their own look, so on those routes it is only a small
 * fixed link back to the index (inline styles, so project CSS such as Bootstrap can't restyle it).
 */
export function Shell() {
	const { pathname } = useLocation();
	const onIndex = pathname === '/' || pathname === '';
	return (
		<>
			{!onIndex && (
				<Link
					to="/"
					style={{
						position: 'fixed', right: 8, bottom: 8, zIndex: 1000, padding: '4px 10px',
						font: '14px/1.4 system-ui, sans-serif', color: '#fff', background: 'rgba(0,0,0,.75)',
						borderRadius: 4, textDecoration: 'none',
					}}
				>
					← All projects
				</Link>
			)}
			<Outlet />
		</>
	);
}

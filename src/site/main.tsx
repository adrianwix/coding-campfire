import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

// Scroll positions are handed over by the app (project pages open at the top, the index restores its
// own), inside the page transition; the browser's own restoration would land a frame late.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<App />
	</StrictMode>,
);

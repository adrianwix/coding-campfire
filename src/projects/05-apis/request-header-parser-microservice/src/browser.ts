import { createBackend } from './core';
import { simulatedIpFromBrowser } from './simulated-ip';

// Runs in the service worker and in the in-page fallback; both read the same navigator and Intl values.
export const backend = createBackend(simulatedIpFromBrowser);

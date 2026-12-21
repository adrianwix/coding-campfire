import { useState, type FormEvent, type ReactNode } from 'react';
import { USE_NODE, resetProject } from './client';
import { useDocumentTitle } from '../site/useDocumentTitle';
import './ui.css';

const repo = 'https://github.com/adrianwix/coding-campfire/tree/main/';

interface PageProps {
  slug: string;
  title: string;
  /** Folder of the project below the repo root, for the code link. */
  dir: string;
  /** Show the "Reset this project's data" action. */
  data?: boolean;
  /** Explains a limit of the in-browser backend. */
  notice?: ReactNode;
  children: ReactNode;
}

/** Page frame of a backend project: title, notice, content and, for data-backed projects, the reset action. */
export function ApiPage({ slug, title, dir, data, notice, children }: PageProps) {
  useDocumentTitle(title);
  const [resetMessage, setResetMessage] = useState('');
  return (
    <main className="api-page">
      <h1>{title}</h1>
      <p>
        {USE_NODE
          ? 'Talking to the real Node server (VITE_BACKEND=node).'
          : 'The API behind this page runs in your browser: a service worker answers its requests.'}{' '}
        <a href={`${repo}${dir}`}>Code</a>
      </p>
      {notice && <p className="api-note">{notice}</p>}
      {children}
      {data && (
        <div className="api-footer">
          <button
            type="button"
            id="reset-data"
            onClick={async () => {
              if (!window.confirm("Delete this project's data in this browser?")) return;
              await resetProject(slug);
              setResetMessage('Data deleted. Reload the page to see the empty state.');
            }}
          >
            Reset this project's data
          </button>
          <span>Data is stored in this browser only (IndexedDB).</span>
          {resetMessage && <strong role="status">{resetMessage}</strong>}
        </div>
      )}
    </main>
  );
}

/** Reads a submitted form and cancels the browser's own submit. */
export function submitted(e: FormEvent<HTMLFormElement>): Record<string, string> {
  e.preventDefault();
  const out: Record<string, string> = {};
  new FormData(e.currentTarget).forEach((v, k) => {
    if (typeof v === 'string') out[k] = v;
  });
  return out;
}

export const urlencoded = (data: Record<string, string>): RequestInit => ({
  headers: { 'content-type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams(data).toString(),
});

export const jsonBody = (method: string, data: unknown): RequestInit => ({
  method,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(data),
});

export const formInit = (method: string, data: Record<string, string>): RequestInit => ({ method, ...urlencoded(data) });

export const pretty = (value: unknown): string =>
  typeof value === 'string' ? value : JSON.stringify(value, null, 2);

/** Output area showing the last response. */
export function Result({ id = 'jsonResult', value }: { id?: string; value: unknown }) {
  return (
    <pre className="api-result" id={id} aria-live="polite">
      {value === undefined ? '' : pretty(value)}
    </pre>
  );
}

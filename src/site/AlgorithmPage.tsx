import type { ReactNode } from 'react';
import '../backend/ui.css';
import { useDocumentTitle } from './useDocumentTitle';

const repo = 'https://github.com/adrianwix/coding-campfire/tree/main/';

/** Page frame of an algorithm project: the function runs in the page on what you type. */
export function AlgorithmPage({ title, dir, children }: { title: string; dir: string; children: ReactNode }) {
  useDocumentTitle(title);
  return (
    <main className="api-page">
      <h1>{title}</h1>
      <p>Runs in your browser. <a href={`${repo}${dir}`}>Code and spec</a></p>
      {children}
    </main>
  );
}

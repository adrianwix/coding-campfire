import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { Marked, Renderer } from 'marked';
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import css from 'highlight.js/lib/languages/css';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import markdown from 'highlight.js/lib/languages/markdown';
import python from 'highlight.js/lib/languages/python';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import { Sprite } from '../../../../site/art/Sprite';
import { artToDataUrl } from '../../../../site/art/dataUrl';
import { bookmark, ringTile } from './art';
import { sanitize } from './sanitize';
// A file of its own, never inlined (the sanitizer refuses data: URLs), so the sample's image can't go dead.
import sampleImage from '../media/sample-train.svg?no-inline';

// Only the languages a notebook is likely to hold, so highlight.js stays small.
for (const [name, lang] of Object.entries({ bash, css, javascript, json, markdown, python, typescript, xml })) {
	hljs.registerLanguage(name, lang);
}

const escapeAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const renderer = new Renderer();
renderer.link = function ({ href, title, tokens }) {
	const text = this.parser.parseInline(tokens);
	return `<a href="${escapeAttr(href)}"${title ? ` title="${escapeAttr(title)}"` : ''}>${text}</a>`;
};
renderer.code = function ({ text, lang }) {
	const known = lang && hljs.getLanguage(lang);
	const value = known ? hljs.highlight(text, { language: lang! }).value : hljs.highlightAuto(text).value;
	return `<pre><code class="hljs">${value}</code></pre>\n`;
};

const marked = new Marked({ renderer, breaks: true });

const STORAGE_KEY = 'pixel-station:markdown';
const MIN = 0.25;
const MAX = 0.75;

interface Saved {
	text: string;
	cursor: number;
	split: number;
}

/**
 * Saved notes from before may hold the sample's old image link (a goo.gl short link that no longer
 * resolves) or an earlier build's file name for the train; point both at the current file.
 */
const SAMPLE_IMAGE_LINE = `![The Coding Campfire train, drawn in pixels](${sampleImage})`;

function reviveSampleImage(text: string): string {
	return text
		.replace('![React Logo w/ Text](https://goo.gl/Umyytc)', SAMPLE_IMAGE_LINE)
		.replace(/[^\s()]*\/sample-train[\w.-]*\.svg(\?[^\s()]*)?/g, sampleImage);
}

function readSaved(): Saved | null {
	try {
		const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<Saved> | null;
		if (!raw || typeof raw.text !== 'string') return null;
		return { text: reviveSampleImage(raw.text), cursor: Number(raw.cursor) || 0, split: Math.min(MAX, Math.max(MIN, Number(raw.split) || 0.5)) };
	} catch {
		return null;
	}
}

function useNarrow(): boolean {
	return useSyncExternalStore(
		cb => {
			const mq = window.matchMedia('(max-width: 760px)');
			mq.addEventListener('change', cb);
			return () => mq.removeEventListener('change', cb);
		},
		() => window.matchMedia('(max-width: 760px)').matches,
		() => false,
	);
}

const time = (d: Date) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

/**
 * A travel notebook: Markdown on the left page, the rendered page on the right, the wire binding
 * between them doubling as the resize handle. On phones the pages become Edit and Preview tabs.
 * The text, the cursor and the split are kept in this browser; a ribbon bookmark moves on each save.
 */
export default function MarkdownPreviewer() {
	const initial = useMemo(readSaved, []);
	const [text, setText] = useState(initial?.text ?? initText);
	const [split, setSplit] = useState(initial?.split ?? 0.5);
	const [tab, setTab] = useState<'edit' | 'preview'>('edit');
	const [savedAt, setSavedAt] = useState<Date | null>(null);
	const [saves, setSaves] = useState(0);
	const [undo, setUndo] = useState<string | null>(null);
	const narrow = useNarrow();
	const editor = useRef<HTMLTextAreaElement>(null);
	const preview = useRef<HTMLDivElement>(null);
	const book = useRef<HTMLDivElement>(null);
	// What is in storage now, so a render that changes nothing does not count as a save.
	const stored = useRef({ text: initial?.text ?? initText, split: initial?.split ?? 0.5 });

	const html = useMemo(() => sanitize(marked.parse(text, { async: false })), [text]);

	// Put the cursor back where it was left.
	useEffect(() => {
		const el = editor.current;
		if (el && initial) el.setSelectionRange(initial.cursor, initial.cursor);
	}, [initial]);

	// Save shortly after typing stops.
	useEffect(() => {
		if (stored.current.text === text && stored.current.split === split) return;
		const id = window.setTimeout(() => {
			try {
				localStorage.setItem(
					STORAGE_KEY,
					JSON.stringify({ text, cursor: editor.current?.selectionStart ?? 0, split } satisfies Saved),
				);
				stored.current = { text, split };
				setSavedAt(new Date());
				setSaves(n => n + 1);
			} catch {
				/* storage full or blocked: the page still works, it just won't remember */
			}
		}, 600);
		return () => window.clearTimeout(id);
	}, [text, split]);

	// Images that fail to load are replaced by a labelled placeholder instead of a broken icon.
	useEffect(() => {
		const root = preview.current;
		if (!root) return;
		const broken = (img: HTMLImageElement) => {
			const note = document.createElement('span');
			note.className = 'md-broken';
			note.setAttribute('role', 'img');
			const alt = img.getAttribute('alt') || 'untitled';
			note.setAttribute('aria-label', `Image could not load: ${alt}`);
			note.textContent = `Image could not load: ${alt}`;
			img.replaceWith(note);
		};
		const imgs = [...root.querySelectorAll('img')];
		const handlers = imgs.map(img => {
			if (img.complete && img.naturalWidth === 0) {
				broken(img);
				return null;
			}
			const onError = () => broken(img);
			img.addEventListener('error', onError, { once: true });
			return () => img.removeEventListener('error', onError);
		});
		return () => handlers.forEach(off => off?.());
	}, [html]);

	const onPreviewClick = (e: React.MouseEvent) => {
		const button = (e.target as HTMLElement).closest<HTMLButtonElement>('.md-copy');
		if (!button) return;
		const code = button.parentElement?.querySelector('pre')?.textContent ?? '';
		navigator.clipboard.writeText(code).then(
			() => {
				button.textContent = 'Copied';
				window.setTimeout(() => (button.textContent = 'Copy'), 1600);
			},
			() => {
				button.textContent = 'Copy blocked';
			},
		);
	};

	const restoreSample = () => {
		setUndo(text);
		setText(initText);
	};

	// Dragging the binding resizes the pages.
	const drag = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
		const rect = book.current?.getBoundingClientRect();
		if (!rect) return;
		const handle = e.currentTarget;
		handle.setPointerCapture(e.pointerId);
		const move = (ev: PointerEvent) => {
			setSplit(Math.min(MAX, Math.max(MIN, (ev.clientX - rect.left) / rect.width)));
		};
		const up = () => {
			handle.removeEventListener('pointermove', move);
			handle.removeEventListener('pointerup', up);
		};
		handle.addEventListener('pointermove', move);
		handle.addEventListener('pointerup', up);
	}, []);

	const onHandleKey = (e: React.KeyboardEvent) => {
		const step = e.shiftKey ? 0.1 : 0.05;
		const next =
			e.key === 'ArrowLeft' ? split - step
			: e.key === 'ArrowRight' ? split + step
			: e.key === 'Home' ? MIN
			: e.key === 'End' ? MAX
			: e.key === 'Enter' ? 0.5
			: null;
		if (next === null) return;
		e.preventDefault();
		setSplit(Math.min(MAX, Math.max(MIN, next)));
	};

	const showEdit = !narrow || tab === 'edit';
	const showPreview = !narrow || tab === 'preview';
	const bookStyle = {
		'--rings': artToDataUrl(ringTile),
		gridTemplateColumns: narrow ? undefined : `minmax(0, ${split}fr) 36px minmax(0, ${1 - split}fr)`,
	} as CSSProperties;

	return (
		<main className="md">
			<div className="md-toolbar">
				{narrow && (
					<div className="md-tabs" role="tablist" aria-label="Notebook page">
						<button
							type="button"
							role="tab"
							id="md-tab-edit"
							aria-selected={tab === 'edit'}
							aria-controls="md-page-source"
							onClick={() => setTab('edit')}
						>
							Edit
						</button>
						<button
							type="button"
							role="tab"
							id="md-tab-preview"
							aria-selected={tab === 'preview'}
							aria-controls="md-page-preview"
							onClick={() => setTab('preview')}
						>
							Preview
						</button>
					</div>
				)}
				<p className="md-saved" role="status">
					{savedAt ? `Saved in this browser at ${time(savedAt)}` : initial ? 'Restored from your last visit' : 'Saves in this browser as you type'}
				</p>
				{undo !== null ? (
					<button
						type="button"
						className="md-btn"
						onClick={() => {
							setText(undo);
							setUndo(null);
						}}
					>
						Undo restore
					</button>
				) : (
					<button type="button" className="md-btn" onClick={restoreSample} disabled={text === initText}>
						Restore sample
					</button>
				)}
			</div>

			<div className="md-cover">
				<div ref={book} className="md-book" style={bookStyle} data-narrow={narrow || undefined}>
					<section
						className="md-page md-page--source"
						id="md-page-source"
						hidden={!showEdit}
						role={narrow ? 'tabpanel' : undefined}
						aria-labelledby={narrow ? 'md-tab-edit' : 'md-label-source'}
					>
						<label className="md-page__label" id="md-label-source" htmlFor="editor">
							Markdown
						</label>
						<textarea
							ref={editor}
							id="editor"
							value={text}
							spellCheck={false}
							onChange={e => {
								setText(e.target.value);
								setUndo(null);
							}}
						/>
					</section>

					{!narrow && (
						<div
							className="md-binding"
							role="separator"
							aria-orientation="vertical"
							aria-label="Resize the pages"
							aria-valuemin={MIN * 100}
							aria-valuemax={MAX * 100}
							aria-valuenow={Math.round(split * 100)}
							aria-valuetext={`Markdown page ${Math.round(split * 100)}% wide`}
							tabIndex={0}
							onPointerDown={drag}
							onKeyDown={onHandleKey}
							onDoubleClick={() => setSplit(0.5)}
						/>
					)}

					<section
						className="md-page md-page--preview"
						id="md-page-preview"
						hidden={!showPreview}
						role={narrow ? 'tabpanel' : undefined}
						aria-labelledby={narrow ? 'md-tab-preview' : 'md-label-preview'}
					>
						<span key={saves} className="md-bookmark" data-moved={saves > 0 || undefined} aria-hidden="true">
							<Sprite art={bookmark} scale={2} />
						</span>
						<h2 className="md-page__label" id="md-label-preview">
							Preview
						</h2>
						<div id="preview" ref={preview} className="md-preview" onClick={onPreviewClick} dangerouslySetInnerHTML={{ __html: html }} />
					</section>
				</div>
			</div>
			<p className="md-note">
				GitHub-flavoured Markdown, rendered with marked. Raw HTML is cleaned before it is shown.
				{narrow ? ' Switch pages with Edit and Preview; your cursor stays where you left it.' : ' Drag the binding, or focus it and use the arrow keys, to resize the pages.'}
			</p>
		</main>
	);
}

const initText = `# Header
## Sub header
[A link](https://codepen.io/adrianwix/)

\`<div>I am a DIV</div>\`

\`\`\`
// this is multi-line code:

const Editor = (props) => {
  return (
    <textarea
      id="editor"
      value={props.value}
      onChange={props.modifyText}
      type="text"
    />
  )
}
\`\`\`
- List
- Of
- Things
***
**Bolded Text**
> #### Blockquote
> bar
> baz
---
${SAMPLE_IMAGE_LINE}
`;

/**
 * A small allow-list sanitizer for the rendered Markdown. Raw HTML in Markdown is passed through by
 * marked, so anything typed into the editor is cleaned before it reaches the page: unknown elements are
 * unwrapped, dangerous ones (script, iframe, forms…) dropped, event handlers and javascript: URLs removed.
 */

const ALLOWED = new Set([
	'a', 'abbr', 'b', 'blockquote', 'br', 'code', 'del', 'details', 'div', 'em', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
	'hr', 'i', 'img', 'input', 'kbd', 'li', 'mark', 'ol', 'p', 'pre', 's', 'small', 'span', 'strong', 'sub',
	'summary', 'sup', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'tr', 'u', 'ul',
]);

const DROP = new Set([
	'script', 'style', 'iframe', 'frame', 'frameset', 'object', 'embed', 'applet', 'form', 'textarea', 'select',
	'button', 'option', 'link', 'meta', 'base', 'svg', 'math', 'template', 'noscript', 'audio', 'video', 'source',
	'canvas', 'dialog', 'portal', 'title', 'head',
]);

const ATTRS: Record<string, string[]> = {
	'*': ['title', 'class'],
	a: ['href'],
	img: ['src', 'alt', 'width', 'height'],
	td: ['align', 'colspan', 'rowspan'],
	th: ['align', 'colspan', 'rowspan'],
	ol: ['start'],
	input: ['type', 'checked', 'disabled'],
};

/** http(s), mailto, in-page and relative links; never javascript:, data: or other schemes. */
export function safeUrl(value: string): boolean {
	const v = value.trim().replace(/[\u0000-\u001F\u007F\s]+/g, '');
	if (!v.includes(':')) return true;
	const scheme = v.slice(0, v.indexOf(':'));
	if (/[/?#]/.test(scheme)) return true;
	return /^(https?|mailto)$/i.test(scheme);
}

function cleanAttributes(el: Element) {
	const tag = el.tagName.toLowerCase();
	const allowed = new Set([...ATTRS['*'], ...(ATTRS[tag] ?? [])]);
	for (const attr of [...el.attributes]) {
		const name = attr.name.toLowerCase();
		if (!allowed.has(name)) el.removeAttribute(attr.name);
		else if ((name === 'href' || name === 'src') && !safeUrl(attr.value)) el.removeAttribute(attr.name);
		else if (name === 'class') {
			const classes = attr.value.split(/\s+/).filter(c => /^(hljs(-[\w-]+)?|language-[\w-]+)$/.test(c));
			if (classes.length) el.setAttribute('class', classes.join(' '));
			else el.removeAttribute('class');
		}
	}
}

function clean(parent: Element) {
	for (const el of [...parent.children]) {
		const tag = el.tagName.toLowerCase();
		const checkbox = tag === 'input' && el.getAttribute('type') === 'checkbox';
		if (DROP.has(tag) || (tag === 'input' && !checkbox)) {
			el.remove();
			continue;
		}
		if (!ALLOWED.has(tag)) {
			clean(el);
			el.replaceWith(...el.childNodes);
			continue;
		}
		cleanAttributes(el);
		if (checkbox) el.setAttribute('disabled', '');
		if (tag === 'a' && el.hasAttribute('href')) {
			el.setAttribute('target', '_blank');
			el.setAttribute('rel', 'noopener noreferrer');
		}
		if (tag === 'img') {
			el.setAttribute('loading', 'lazy');
			el.setAttribute('decoding', 'async');
		}
		clean(el);
	}
	// Comments can hide conditional markup; drop them.
	for (const node of [...parent.childNodes]) if (node.nodeType === Node.COMMENT_NODE) node.remove();
}

/** Returns sanitized HTML, with each code block wrapped so it can carry a Copy button. */
export function sanitize(html: string, copyLabel = 'Copy'): string {
	const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
	clean(doc.body);
	for (const pre of [...doc.body.querySelectorAll('pre')]) {
		const wrap = doc.createElement('div');
		wrap.className = 'md-code';
		const button = doc.createElement('button');
		button.type = 'button';
		button.className = 'md-copy';
		button.textContent = copyLabel;
		pre.replaceWith(wrap);
		wrap.append(button, pre);
	}
	return doc.body.innerHTML;
}

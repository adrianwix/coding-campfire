import React, { useState } from "react";
import { Marked, Renderer } from "marked";
import hljs from "highlight.js";
import "./App.scss";
import "highlight.js/styles/atom-one-dark.css";

import Editor from "./components/Editor";
import Preview from "./components/Preview";

const renderer = new Renderer();

renderer.link = function({ href, title, tokens }) {
	const text = this.parser.parseInline(tokens);
	return `<a target="_blank" href="${href}" title="${title}">${text}</a>`;
};

renderer.code = function({ text }) {
	return `<pre><code class="hljs">${hljs.highlightAuto(text).value}</code></pre>\n`;
};

const marked = new Marked({ renderer, breaks: true });

const MarkdownPreviewer: React.FC = () => {
	const [text, setText] = useState(initText);

	return (
		<div className="flex" id="app">
			<Editor value={text} modifyText={e => setText(e.target.value)} />
			<Preview marked={{ __html: marked.parse(text, { async: false }) }} />
		</div>
	);
};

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
![React Logo w/ Text](https://goo.gl/Umyytc)
`;

export default MarkdownPreviewer;

import React, { useState } from "react";
import { Marked, Renderer } from "marked";
import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import css from "highlight.js/lib/languages/css";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import markdown from "highlight.js/lib/languages/markdown";
import python from "highlight.js/lib/languages/python";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";

// highlightAuto() guesses among the registered languages. Registering the common ones instead of all ~190
// of highlight.js keeps this route's chunk small.
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("css", css);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("json", json);
hljs.registerLanguage("markdown", markdown);
hljs.registerLanguage("python", python);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("xml", xml);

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

import indexCss from './src/index.css?inline'
import css from './src/App.scss?inline'
import highlight from 'highlight.js/styles/atom-one-dark.css?inline'
import { useInjectedCss } from '../../../site/useInjectedCss'
import MarkdownPreviewer from './src/MarkdownPreviewer'

const styles = [indexCss, css, highlight]

export default function MarkdownPreviewerRoute() {
    useInjectedCss(styles)
    return <MarkdownPreviewer />
}

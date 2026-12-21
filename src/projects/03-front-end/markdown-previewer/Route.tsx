import css from './src/notebook.css?inline'
import { useInjectedCss } from '../../../site/useInjectedCss'
import MarkdownPreviewer from './src/MarkdownPreviewer'

const styles = [css]

export default function MarkdownPreviewerRoute() {
    useInjectedCss(styles)
    return <MarkdownPreviewer />
}

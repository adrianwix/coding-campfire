import css from './src/quote-machine.css?inline'
import { useInjectedCss } from '../../../site/useInjectedCss'
import App from './src/App'

const styles = [css]

export default function RandomQuoteMachine() {
    useInjectedCss(styles)
    return <App />
}

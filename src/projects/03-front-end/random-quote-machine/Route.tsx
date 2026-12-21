import bootstrap from 'bootstrap/dist/css/bootstrap.min.css?inline'
import indexCss from './src/index.css?inline'
import css from './src/App.sass?inline'
import { useInjectedCss } from '../../../site/useInjectedCss'
import App from './src/App'

const styles = [bootstrap, indexCss, css]

export default function RandomQuoteMachine() {
    useInjectedCss(styles)
    return <App />
}

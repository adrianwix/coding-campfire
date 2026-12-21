import css from './src/App.scss?inline'
import { useInjectedCss } from '../../../site/useInjectedCss'
import DrumMachine from './src/DrumMachine'

const styles = [css]

export default function DrumMachineRoute() {
    useInjectedCss(styles)
    return <DrumMachine />
}

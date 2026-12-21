import css from './src/pomodoro.css?inline'
import { useInjectedCss } from '../../../site/useInjectedCss'
import Pomodoro from './src/Pomodoro'

const styles = [css]

export default function PomodoroClockRoute() {
    useInjectedCss(styles)
    return <Pomodoro />
}

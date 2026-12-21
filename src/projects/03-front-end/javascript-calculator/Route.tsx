import css from './src/calculator.css?inline'
import { useInjectedCss } from '../../../site/useInjectedCss'
import Calculator from './src/Calculator'

const styles = [css]

export default function CalculatorRoute() {
    useInjectedCss(styles)
    return <Calculator />
}

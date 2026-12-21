import normalize from 'normalize.css/normalize.css?inline'
import bootstrap from 'bootstrap/dist/css/bootstrap.css?inline'
import css from './src/style.sass?inline'
import { ChartHost } from '../../../site/ChartHost'
import { mount } from './src/main'

const font = '@import url("https://fonts.googleapis.com/css?family=Roboto+Mono:700");'
const styles = [font, normalize, bootstrap, css]

// The original page body. `<buttom>` is the original typo; its ids are what the clock's code looks up.
const html = `
<h1>Pomodoro Clock</h1>
<div class="row">
  <div class="number">
    <span id="hour">00</span>
  </div>
  <span>:</span>
  <div class="number">
    <span id="minute">00</span>
  </div>
  <span>:</span>
  <div class="number">
    <span id="second">00</span>
  </div>
</div>

<div class="row clockButtoms">
  <div class="col-auto ms-auto">
    <h3>Session<br>Time</h3>
    <buttom id="sessionMinus">-</buttom>
    <span id="sessionTime">10</span>
    <buttom id="sessionPlus">+</buttom>
    <buttom id="start">Start</buttom>
  </div>
  <div class="col-auto me-auto">
    <h3>Break<br>Time</h3>
    <span id="breakMinus">-</span>
    <span id="breakTime">10</span>
    <span id="breakPlus">+</span>
  </div>
</div>

<div class="superContainer">
  <div id="myContainer"></div>
  <div id="timerClock"></div>
</div>`

/** The p5 sketches are created on mount and removed on unmount (see ChartHost). */
export default function PomodoroClock() {
    return <ChartHost html={html} styles={styles} mount={mount} />
}

import p5 from 'p5';
import 'normalize.css';
import 'bootstrap/dist/css/bootstrap.css';
import './style.sass';

function addCero(num: number): string | number {
  const str = num.toString();
  if (str.length == 1) {
    return "0" + num;
  }
  return num;
}

function byId(id: string): HTMLElement {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el;
}

const mainClock = (s: p5) => {

  let sT: number, bsT: number;

  s.setup = () => {
    s.createCanvas(400, 400);

    const sessionTime = byId('sessionTime'),
        sessionMinus = byId('sessionMinus'),
        sessionPlus = byId('sessionPlus');

    sessionMinus.addEventListener("click", () => {
      sT = parseInt(sessionTime.textContent ?? "0");
      if (sT != 0) {
        sT--;
        sessionTime.textContent = String(addCero(sT));
      }
    });

    sessionPlus.addEventListener("click", () => {
      sT = parseInt(sessionTime.textContent ?? "0");
      if (sT != 60) {
        sT++;
        sessionTime.textContent = String(addCero(sT));
      }
    });

    const breakTime = byId('breakTime'),
        breakMinus = byId('breakMinus'),
        breakPlus = byId('breakPlus');

    breakMinus.addEventListener("click", () => {
      bsT = parseInt(breakTime.textContent ?? "0");
      if (bsT != 0) {
        bsT--;
        breakTime.textContent = String(addCero(bsT));
      }
    });

    breakPlus.addEventListener("click", () => {
      bsT = parseInt(breakTime.textContent ?? "0");
      if (bsT != 60) {
        bsT++;
        breakTime.textContent = String(addCero(bsT));
      }
    });
  };

  s.draw = () => {
    s.background(0);
    s.translate(200, 200);
    s.angleMode(s.DEGREES);
    s.rotate(-90);

    const hr = s.hour();
    const mn = s.minute();
    const sc = s.second();

    byId("hour").innerHTML = String(addCero(hr));
    byId("minute").innerHTML = String(addCero(mn));
    byId("second").innerHTML = String(addCero(sc));

    s.strokeWeight(8);
    s.noFill();

    s.stroke(46, 71, 145);
    const hourAngle = s.map(hr % 12, 0, 12, 0, 360);
    s.arc(0, 0, 300, 300, 0, hourAngle);

    s.stroke(130, 45, 159);
    const minuteAngle = s.map(mn, 0, 60, 0, 360);
    s.arc(0, 0, 280, 280, 0, minuteAngle);

    s.stroke(172, 40, 55);
    const secondAngle = s.map(sc, 0, 60, 0, 360);
    s.arc(0, 0, 260, 260, 0, secondAngle);

    s.push();
    s.rotate(hourAngle);
    s.stroke(46, 71, 145);
    s.line(0, 0, 150, 0);
    s.pop();

    s.push();
    s.rotate(minuteAngle);
    s.stroke(130, 45, 159);
    s.line(0, 0, 140, 0);
    s.pop();

    s.push();
    s.rotate(secondAngle);
    s.stroke(172, 40, 55);
    s.line(0, 0, 130, 0);
    s.pop();

    s.stroke(255);
    s.point(0, 0);
  };
};

new p5(mainClock, byId("myContainer"));

const timerClock = (w: p5) => {

  let sT = 600,
      bsT = 600,
      counter = 600,
      bcounter = 600,
      state = false,
      bState = false;

  w.setup = () => {
    w.createCanvas(200, 400);
    w.angleMode(w.DEGREES);
    w.frameRate(1);

    const sessionTime = byId('sessionTime');
    const breakTime = byId('breakTime');
    const start = byId('start');

    start.addEventListener("click", () => {
      sT = parseInt(sessionTime.textContent ?? "0") * 60;
      counter = sT;
      state = true;

      bsT = parseInt(breakTime.textContent ?? "0") * 60;
      bcounter = bsT;
    });
  };

  w.draw = () => {
    w.background(0);

    //SESSION TIMER
    w.translate(100, 100);

    const m = addCero(Math.floor(counter / 60));
    const s = addCero(counter % 60);

    const ms = m + ":" + s;
    w.strokeWeight(1);
    w.stroke(48, 235, 18);
    w.fill(48, 235, 18);
    w.textSize(32);
    w.textAlign(w.CENTER, w.CENTER);
    w.text(ms, 0, 0);

    w.rotate(-90);
    w.strokeWeight(8);
    w.noFill();
    w.stroke(48, 235, 18);
    const sTminuteAngle = w.map(counter, 0, sT, 0, 360);
    w.arc(0, 0, 180, 180, 0, sTminuteAngle);

    if (state) {
      counter--;
    }
    if (counter == 0) {
      bState = true;
      state = false;
    }

    //BREAK TIMER
    w.rotate(90);
    w.translate(0, 200);

    const bm = addCero(Math.floor(bcounter / 60));
    const bs = addCero(bcounter % 60);

    const bms = bm + ":" + bs;
    w.strokeWeight(1);
    w.stroke(200, 47, 47);
    w.fill(200, 47, 47);
    w.textSize(32);
    w.textAlign(w.CENTER, w.CENTER);
    w.text(bms, 0, 0);

    w.rotate(-90);
    w.strokeWeight(8);
    w.noFill();
    w.stroke(200, 47, 47);
    const bsTminuteAngle = w.map(bcounter, 0, bsT, 0, 360);
    w.arc(0, 0, 180, 180, 0, bsTminuteAngle);

    if (bState) {
      bcounter--;
    }
    if (bcounter == 0) {
      bState = false;
      state = true;
      sT = parseInt(byId('sessionTime').textContent ?? "0") * 60;
      counter = sT;
      bsT = parseInt(byId('breakTime').textContent ?? "0") * 60;
      bcounter = bsT;
    }
  };
};

new p5(timerClock, byId("timerClock"));

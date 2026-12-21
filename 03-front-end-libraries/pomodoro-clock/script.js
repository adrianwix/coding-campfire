var mainClock = function (s) {

  var sTm, sT, bsT;

  s.setup = function() {
    s.createCanvas(400, 400);

    var sessionTime = document.getElementById('sessionTime'),
        sessionMinus = document.getElementById('sessionMinus'),
        sessionPlus = document.getElementById('sessionPlus');

    sessionMinus.addEventListener("click", function() {
      sT = parseInt(sessionTime.textContent);
      if (sT != 0) {
        sT--;
        sessionTime.textContent = s.addCero(sT);
      }
    });

    sessionPlus.addEventListener("click", function() {
      sT = parseInt(sessionTime.textContent);
      if (sT != 60) {
        sT++;
        sessionTime.textContent = s.addCero(sT);
      }
    });

    var breakTime = document.getElementById('breakTime'),
        breakMinus = document.getElementById('breakMinus'),
        breakPlus = document.getElementById('breakPlus');

    breakMinus.addEventListener("click", function() {
      bsT = parseInt(breakTime.textContent);
      if (bsT != 0) {
        bsT--;
        breakTime.textContent = s.addCero(bsT);
      }
    });

    breakPlus.addEventListener("click", function() {
      bsT = parseInt(breakTime.textContent);
      if (bsT != 60) {
        bsT++;
        breakTime.textContent = s.addCero(bsT);
      }
    });
  }

  s.draw = function() {
    s.background(0);
    s.translate(200, 200);
    s.angleMode(s.DEGREES);
    s.rotate(-90);

    let hr = s.hour();
    let mn = s.minute();
    let sc = s.second();

    let workHour = document.getElementById("hour");
    workHour.innerHTML = s.addCero(hr);

    let workMinute = document.getElementById("minute");
    workMinute.innerHTML = s.addCero(mn);

    let workSecond = document.getElementById("second");
    workSecond.innerHTML = s.addCero(sc);

    s.strokeWeight(8);
    s.noFill();

    s.stroke(46, 71, 145);
    let hourAngle = s.map(hr % 12, 0, 12, 0, 360);
    s.arc(0, 0, 300, 300, 0, hourAngle);

    //ESTE INDICA EL TIEMPO DE LA SESION
    // if (sTm != undefined) {
    //   s.stroke(255, 255, 255);
    //   let sTminuteAngle = s.map(sTm, 0, 60, 0, 360);
    //   s.arc(0, 0, 280, 280, 0, sTminuteAngle);
    // }

    s.stroke(130, 45, 159);
    let minuteAngle = s.map(mn, 0, 60, 0, 360);
    s.arc(0, 0, 280, 280, 0, minuteAngle);

    s.stroke(172, 40, 55);
    let secondAngle = s.map(sc, 0, 60, 0, 360);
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
    s.point(0,0);
  }

  s.addCero = function(num) {
    var str = num.toString();
    if (str.length == 1) {
      return "0" + num;
    }
    return num;
  }

}

var myp5 = new p5(mainClock, "myContainer");

var timerClock = function(w) {

  var sT = 600,
      bsT = 600,
      counter = 600,
      bcounter = 600,
      state = false,
      bState = false;

  w.setup = function() {
    w.createCanvas(200, 400);
    w.angleMode(w.DEGREES);
    w.frameRate(1);

    var sessionTime = document.getElementById('sessionTime');
    var breakTime = document.getElementById('breakTime');
    var start = document.getElementById('start');

    start.addEventListener("click", function() {
      sT = parseInt(sessionTime.textContent) * 60;
      counter = sT;
      state = true;

      bsT = parseInt(breakTime.textContent) * 60;
      bcounter = bsT;
      // bstate = true;
    });
  }

  w.draw = function() {
    w.background(0);

    //SESSION TIMER
    w.translate(100, 100);

    let m = Math.floor(parseInt(counter)/60);
    m = w.addCero(m);
    let s = parseInt(counter)%60;
    s = w.addCero(s);

    let ms = m + ":" + s;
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
    let sTminuteAngle = w.map(counter, 0, sT, 0, 360);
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

    let bm = Math.floor(parseInt(bcounter)/60);
    bm = w.addCero(bm);
    let bs = parseInt(bcounter)%60;
    bs = w.addCero(bs);

    let bms = bm + ":" + bs;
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
    let bsTminuteAngle = w.map(bcounter, 0, bsT, 0, 360);
    w.arc(0, 0, 180, 180, 0, bsTminuteAngle);

    if (bState) {
      bcounter--;
    }
    if (bcounter == 0) {
      bState = false;
      state = true;
      sT = parseInt(sessionTime.textContent) * 60;
      counter = sT;
      bsT = parseInt(breakTime.textContent) * 60;
      bcounter = bsT;
    }

  }

  w.addCero = function(num) {
    var str = num.toString();
    if (str.length == 1) {
      return "0" + num;
    }
    return num;
  }
}

var myp5timer = new p5(timerClock, "timerClock");
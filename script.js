(function () {
  const massInput = document.getElementById("mass");
  const kInput = document.getElementById("k");
  const ampInput = document.getElementById("amplitude");
  const massValue = document.getElementById("mass-value");
  const kValue = document.getElementById("k-value");
  const ampValue = document.getElementById("amplitude-value");
  const theoryEl = document.getElementById("theory");
  const measuredEl = document.getElementById("measured");
  const startBtn = document.getElementById("start");
  const stopBtn = document.getElementById("stop");
  const measureBtn = document.getElementById("measure");
  const clearBtn = document.getElementById("clear");
  const logList = document.getElementById("log-list");
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");

  let running = false;
  let startTime = 0;
  let phase = 0;
  let measuring = false;
  let measureStart = null;
  let lastSign = 0;
  let crossings = 0;
  let animationId = null;

  const STORAGE_KEY = "lantern-spring-log";

  function getParams() {
    const m = parseFloat(massInput.value);
    const k = parseFloat(kInput.value);
    const A = parseFloat(ampInput.value) / 100; // meters
    return { m, k, A };
  }

  function theoreticalPeriod(m, k) {
    if (m <= 0 || k <= 0) return null;
    return 2 * Math.PI * Math.sqrt(m / k);
  }

  function updateLabels() {
    const { m, k, A } = getParams();
    massValue.textContent = m.toFixed(2);
    kValue.textContent = k.toFixed(1);
    ampValue.textContent = Math.round(A * 100);
    const T = theoreticalPeriod(m, k);
    theoryEl.textContent = T ? T.toFixed(3) : "—";
  }

  function draw(time) {
    const { m, k, A } = getParams();
    const omega = Math.sqrt(k / m);
    const t = running ? (time - startTime) / 1000 : 0;
    const x = A * Math.cos(omega * t + phase);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const cx = canvas.width / 2;
    const top = 40;
    const rest = 220;
    const scale = 800; // pixels per meter for visual

    const y = rest + x * scale;

    // Ceiling
    ctx.fillStyle = "#44403c";
    ctx.fillRect(cx - 60, top - 8, 120, 8);

    // Spring (zigzag)
    ctx.strokeStyle = "#78716c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const coils = 12;
    const springLen = Math.max(20, y - top);
    ctx.moveTo(cx, top);
    for (let i = 1; i <= coils; i++) {
      const yy = top + (springLen * i) / coils;
      const xx = cx + (i % 2 === 0 ? 12 : -12);
      ctx.lineTo(xx, yy);
    }
    ctx.lineTo(cx, y);
    ctx.stroke();

    // Mass
    ctx.fillStyle = "#0f766e";
    ctx.beginPath();
    ctx.roundRect(cx - 28, y - 18, 56, 36, 6);
    ctx.fill();
    ctx.fillStyle = "white";
    ctx.font = "12px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(m.toFixed(2) + " kg", cx, y + 5);

    // Equilibrium line
    ctx.strokeStyle = "#d6d3d1";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(40, rest);
    ctx.lineTo(canvas.width - 40, rest);
    ctx.stroke();
    ctx.setLineDash([]);

    checkMeasure(time);
  }

  function loop(time) {
    draw(time);
    if (running) {
      animationId = requestAnimationFrame(loop);
    }
  }

  function startFixed() {
    if (running) return;
    const { m, k } = getParams();
    if (m <= 0 || k <= 0) return;
    running = true;
    startTime = performance.now();
    phase = 0;
    startBtn.disabled = true;
    stopBtn.disabled = false;
    animationId = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    if (animationId) cancelAnimationFrame(animationId);
    startBtn.disabled = false;
    stopBtn.disabled = true;
    measuring = false;
    measureBtn.disabled = false;
    measuredEl.textContent = "—";
  }

  function measure() {
    if (!running) return;
    measuring = true;
    measureStart = null;
    crossings = 0;
    lastSign = 0;
    measureBtn.disabled = true;
    measuredEl.textContent = "timing…";
  }

  function checkMeasure(time) {
    if (!measuring || !running) return;
    const { m, k } = getParams();
    const omega = Math.sqrt(k / m);
    const t = (time - startTime) / 1000;
    const pos = Math.cos(omega * t + phase);
    const sign = Math.sign(pos);

    if (lastSign !== 0 && sign !== lastSign && sign !== 0) {
      crossings++;
      if (crossings === 1) {
        measureStart = time;
      } else if (crossings === 3) { // two half-cycles = one full period
        const period = (time - measureStart) / 1000;
        measuredEl.textContent = period.toFixed(3);
        addLogEntry(m, k, period);
        measuring = false;
        measureBtn.disabled = false;
      }
    }
    lastSign = sign;
  }

  // Patch draw to also check measure
  // Integrated into loop above

  function addLogEntry(m, k, measured) {
    const T = theoreticalPeriod(m, k);
    const entry = {
      time: new Date().toISOString(),
      mass: m,
      k: k,
      measured: measured,
      theory: T
    };
    const log = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    log.unshift(entry);
    if (log.length > 30) log.pop();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(log));
    renderLog();
  }

  function renderLog() {
    const log = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    logList.innerHTML = "";
    if (log.length === 0) {
      logList.innerHTML = "<li>No measurements yet.</li>";
      return;
    }
    log.forEach(entry => {
      const li = document.createElement("li");
      const d = new Date(entry.time);
      li.textContent = `${d.toLocaleTimeString()} · m=${entry.mass.toFixed(2)} k=${entry.k.toFixed(1)} · measured ${entry.measured.toFixed(3)} s (theory ${entry.theory.toFixed(3)} s)`;
      logList.appendChild(li);
    });
  }

  function clearLog() {
    localStorage.removeItem(STORAGE_KEY);
    renderLog();
  }

  // Wire events
  massInput.addEventListener("input", updateLabels);
  kInput.addEventListener("input", updateLabels);
  ampInput.addEventListener("input", updateLabels);
  startBtn.addEventListener("click", startFixed);
  stopBtn.addEventListener("click", stop);
  measureBtn.addEventListener("click", measure);
  clearBtn.addEventListener("click", clearLog);

  stopBtn.disabled = true;
  updateLabels();
  renderLog();
  // Initial static draw
  draw(performance.now());
})();

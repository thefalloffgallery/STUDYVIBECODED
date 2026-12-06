(() => {
  "use strict";
  const { units, lessons, days, resources, book } = window.physicsCourse;
  const chapters = window.lessonChapters;
  const main = document.querySelector("main");
  const student = document.body.hasAttribute("data-student");
  const graphInk = student ? "#e5ece8" : "#202020";
  const graphAccent = student ? "#a0ceb9" : "#616161";
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const storageKey = "physics-study-room-v1";
  const emptyState = { complete: {}, days: {}, recent: "" };
  let state = emptyState;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (saved && saved.complete && saved.days) state = saved;
  } catch {}
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
  }

  const escape = value => String(value).replace(/[&<>"']/g, letter => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[letter]
  ));
  const link = (hash, title, kind = "") => `<a class="${kind}" href="#${hash}">${escape(title)}</a>`;
  const lessonLink = lesson => `<a class="lesson-link" href="#lesson/${lesson.id}"><span>${escape(lesson.title)}</span>${state.complete[lesson.id] ? "<small>Completed</small>" : ""}</a>`;
  const math = value => window.katex ? katex.renderToString(value, { throwOnError: false, output: "htmlAndMathml" }) : escape(value);
  const paragraph = value => value.split(/\$([^$]+)\$/g)
    .map((part, index) => index % 2 ? math(part) : escape(part)).join("");
  const formula = value => `<div class="formula">${math(value)}</div>`;
  const header = (code, title, caption = "") => `<header class="page-head"><div class="eyebrow">${escape(code)}</div><h1>${escape(title)}</h1>${caption ? `<p class="lead">${escape(caption)}</p>` : ""}</header>`;
  const progressCount = () => lessons.filter(lesson => state.complete[lesson.id]).length;
  const chapterFor = id => chapters.find(chapter => chapter.sections.some(section => section.ids.includes(id)));
  const bookSection = group => `<section class="book-section"><h2>${escape(group.title)}</h2>
    <div class="lesson-grid">${group.ids.map(id => lessonLink(byId.get(id))).join("")}</div></section>`;

  function home() {
    const done = progressCount();
    const recent = byId.get(state.recent) || lessons[0];
    const currentChapterId = window.studyProgress.read("physics").chapter;
    const lastLessonChapter = chapterFor(state.recent);
    const recentChapter = currentChapterId === undefined ? lastLessonChapter
      : chapters.find(chapter => chapter.id === currentChapterId);
    const resume = recentChapter && (!state.recent || (lastLessonChapter && lastLessonChapter !== recentChapter))
      ? link("chapter/" + recentChapter.id, "Open current chapter", "button primary")
      : link("lesson/" + recent.id, done || state.recent ? "Continue studying" : "Start learning", "button primary");
    return `<section class="hero"><div><p class="eyebrow">AS &amp; A Level · WPH11–WPH16</p><h1>Understand physics.<br>Practise it step by step.</h1>
      <p class="lead">Read a lesson, work through an example, and check your answer with hints when you get stuck.</p>
      <div class="actions">${resume}${student ? '<a class="button" href="../index.html#plan/physics">Follow the 6-day plan</a>' : link("plan", "Follow the Materials plan", "button")}</div></div>
      <div class="hero-aside"><h2>Your course progress</h2><p><strong>${done} of ${lessons.length}</strong> lessons completed</p><progress value="${done}" max="${lessons.length}" aria-label="Completed lessons"></progress>
      ${recentChapter ? `<p>Current chapter · ${link("chapter/" + recentChapter.id, "Chapter " + recentChapter.number + " · " + recentChapter.title)}</p>` : ""}</div></section>
      <section class="section"><h2>WPH11 chapters</h2><div class="unit-grid">${chapters.map(chapter => {
        const ids = chapter.sections.flatMap(section => section.ids);
        const completed = ids.filter(id => state.complete[id]).length;
        const current = chapter === recentChapter;
        return `<a class="unit-card" href="#chapter/${chapter.id}" ${current ? 'data-current-chapter' : ""}>
          <span class="code">Chapter ${chapter.number}</span><h3>${escape(chapter.title)}</h3>
          <span class="muted">${completed} / ${ids.length} lessons complete${current ? " · Current chapter" : ""}</span></a>`;
      }).join("")}</div></section>
      <section class="section"><h2>Choose a unit</h2><div class="unit-grid">${units.map(unit => {
        const list = lessons.filter(lesson => lesson.unit === unit.id);
        const completed = list.filter(lesson => state.complete[lesson.id]).length;
        return `<a class="unit-card" href="#unit/${unit.id}"><span class="code">${unit.id}</span><h3>${escape(unit.title)}</h3><span class="muted">${completed} / ${list.length} lessons complete</span></a>`;
      }).join("")}</div></section>
      <section class="section"><h2>Study resources</h2><div class="resources">${link("formulas", "Formula library")}${student ? '<a href="../finished.html?subject=physics">Practice and exams</a>' : resources.map(item => `<a href="${escape(item.url)}">${escape(item.title)}</a>`).join("")}</div></section>`;
  }
  function unitPage(unit) {
    if (unit.id === "WPH11") {
      return link("home", "All units", "crumb") + header(unit.id, unit.title, unit.desc) + book.map(bookSection).join("");
    }
    return link("home", "All units", "crumb") + header(unit.id, unit.title, unit.desc) +
      `<div class="lesson-grid">${lessons.filter(lesson => lesson.unit === unit.id).map(lessonLink).join("")}</div>`;
  }
  function chapterPage(chapter) {
    const ids = chapter.sections.flatMap(section => section.ids);
    const completed = ids.filter(id => state.complete[id]).length;
    return link("home", "All chapters", "crumb") +
      header("WPH11 · Chapter " + chapter.number, chapter.title, completed + " / " + ids.length + " lessons complete") +
      chapter.sections.map(bookSection).join("");
  }
  function checkCard(lesson) {
    if (!lesson.check) return "";
    const { prompt, unit, choices } = lesson.check;
    const input = choices
      ? `<label>Choose your answer<select name="answer" required><option value="">Select an option</option>${choices.map((choice, index) => `<option value="${index}">${escape(choice)}</option>`).join("")}</select></label>`
      : `<label>Your answer${unit ? ` (${escape(unit)})` : ""}<input name="answer" type="text" inputmode="text" autocomplete="off" required></label>`;
    return `<section class="panel"><h2>Check your understanding</h2><p>${paragraph(prompt)}</p>
      ${choices ? "" : "<p class=\"muted\">Enter the value without units. Decimals, fractions, and e-notation are accepted.</p>"}
      <form class="answer-form" data-id="${lesson.id}"><div class="controls">${input}<button class="primary" type="submit">Check answer</button><button type="button" data-hint>Show a hint</button></div>
      <p class="feedback" role="status" aria-live="polite"></p><p class="hint" aria-live="polite" hidden></p>
      <details><summary>See every worked step</summary><ol>${lesson.check.hints.map(step => `<li>${paragraph(step)}</li>`).join("")}<li><p>${paragraph(lesson.check.solution)}</p></li></ol></details></form></section>`;
  }
  function lessonPage(lesson) {
    const unit = units.find(item => item.id === lesson.unit);
    const chapter = chapterFor(lesson.id);
    const breadcrumb = chapter ? link("chapter/" + chapter.id, "Chapter " + chapter.number + " · " + chapter.title, "crumb")
      : link("unit/" + unit.id, unit.title, "crumb");
    const siblings = unit.id === "WPH11" ? book.flatMap(group => group.ids.map(id => byId.get(id))) :
      lessons.filter(item => item.unit === unit.id);
    const today = student ? window.studyNavigation?.fromPlan(lesson.id) : null;
    const next = today ? byId.get(today.next) : siblings[siblings.findIndex(item => item.id === lesson.id) + 1];
    const back = today ? `<a class="button" href="${today.back}">Back to today’s plan</a>` : "";
    const backLink = today ? `<a class="lesson-plan-return" href="${today.back}">Back to today’s plan</a>` : "";
    const nextAction = next ? link("lesson/" + next.id, today ? "Next in today’s plan" : "Next lesson", "button")
      : today ? "" : link("unit/" + unit.id, "Back to unit", "button");
    const notes = student ? studentNotes(lesson) : window.physicsNotebook.render(lesson, paragraph, escape, lesson.lab ? labCard(lesson.lab) : "");
    return `<div class="physics-lesson"><div class="lesson-breadcrumbs">${breadcrumb}${backLink}</div>${notes}
        ${student ? "" : (window.lessonVideo?.(lesson.id) || "")}
        ${window.lessonExams.render(lesson, paragraph)}
        <div class="physics-lesson-controls actions"><button type="button" data-complete="${lesson.id}" aria-pressed="${Boolean(state.complete[lesson.id])}">${state.complete[lesson.id] ? "Mark as unfinished" : "Mark complete"}</button>${nextAction}${back}</div></div>`;
  }
  function studentNotes(lesson) {
    const video = window.lessonVideo?.(lesson.id) || "";
    const starter = {
      "newton-s-laws-of-motion": "Net force means the sum of the signed forces. Pick right as positive. A force of 10 N to the right and 4 N to the left gives $+10+(-4)=+6$ N, toward the right.",
      "fluids-density-and-upthrust": "Displaced volume is the volume of the object actually under the surface. For example, 0.004 m³ under water displaces 0.004 m³ of water. Use the density of the water in the upthrust equation.",
      "motion-graphs": "On a velocity–time graph, height gives velocity, slope gives acceleration and signed area gives displacement. In the simulation the runner starts at +4 m/s and reaches −4 m/s after 4 s. The slope is $(-4-4)/(4-0)=-2$ m/s². The two triangle areas are $+\\tfrac12(2)(4)=+4$ m and $-\\tfrac12(2)(4)=-4$ m. They give zero displacement and a total distance of 8 m.",
      "terminal-velocity": "Upthrust acts as soon as the sphere is submerged. Drag starts at zero for a sphere released from rest. As drag grows, the downward net force gets smaller. Zero net force gives constant velocity.",
      "stress-strain-and-the-young-modulus": "Convert stress to pascals first: $1\\,\\mathrm{MPa}=10^6\\,\\mathrm{Pa}$ and $1\\,\\mathrm{GPa}=10^9\\,\\mathrm{Pa}$. For example, $80\\,\\mathrm{MPa}=80\\times10^6\\,\\mathrm{Pa}$. If strain is $0.002$, then $E=(80\\times10^6)/0.002=4\\times10^{10}\\,\\mathrm{Pa}$. Divide by $10^9$ to get $40\\,\\mathrm{GPa}$."
    }[lesson.id];
    const {equations,visual}=lesson.notebook;
    const worked = lesson.id === "conservation-of-linear-momentum" ? [
      {title:"Carts moving in opposite directions",lines:[
        "A 2 kg cart moves right at 4 m/s and a 1 kg cart moves left at 2 m/s. They stick together. External impulse is negligible.",
        "Take right as positive. Write the initial velocities as $+4$ and $-2$ m/s.",
        "Initial momentum is $2(+4)+1(-2)=8-2=+6$ kg·m/s.",
        "The joined mass is $2+1=3$ kg. Equating final and initial momentum gives $3v=+6$, so $v=+2$ m/s to the right.",
      ]},
      {title:"Recoil from rest",lines:[
        "Two skaters of masses 40 kg and 60 kg are initially at rest. The 40 kg skater moves left at 3 m/s after they push apart. Ignore external horizontal impulse.",
        "Take right as positive. Total momentum remains zero, so $40(-3)+60v=0$.",
        "The first skater has momentum $-120$ kg·m/s. Therefore $60v=+120$ and $v=+2$ m/s to the right.",
      ]},
    ] : lesson.notebook.worked;
    const items = rows => rows.map(row=>`<li>${paragraph(row)}</li>`).join("");
    return header(lesson.unit, lesson.title) +
      '<div class="exam-jump actions lesson-toolbar">' +
      (video ? '<button type="button" data-video-jump>Video help</button>' : "") +
      '<button type="button" class="primary" data-exam-jump>Lesson exam</button></div>' +
      '<div class="stack student-physics">' +
      `<section class="panel"><h2>Learn the idea</h2>${starter ? "<p>"+paragraph(starter)+"</p>" : ""}
        ${lesson.teach.map(row=>`<p>${paragraph(row)}</p>`).join("")}</section>` +
      (lesson.terms.length ? `<section class="panel"><h2>Key terms</h2><ul>${items(lesson.terms)}</ul></section>` : "") +
      (equations.length ? '<section class="panel"><h2>Equations and units</h2>' + equations.map(group=>
        `<div class="study-physics-group">${group.title ? "<h3>"+escape(group.title)+"</h3>" : ""}<ul>${items(group.lines)}</ul></div>`).join("") + '</section>' : "") +
      (worked.length ? '<section class="panel lesson-example"><h2>Worked examples</h2>' + worked.map(group=>
        `<div class="study-physics-group">${group.title ? "<h3>"+escape(group.title)+"</h3>" : ""}<ol>${items(group.lines)}</ol></div>`).join("") + '</section>' : "") +
      video +
      (visual?.caption ? `<section class="panel"><h2>${escape(visual.title)}</h2><p>${paragraph(visual.caption)}</p></section>` : "") +
      window.physicsSimulations.card(lesson.id) + (lesson.lab ? labCard(lesson.lab) : "") + '</div>';
  }
  function labCard(type) {
    if (type === "oscillation") return `<section class="panel lab" data-lab="oscillation"><h2>Explore oscillation phase</h2>
      <p>Compare displacement and velocity from release at maximum displacement. Each curve uses its own peak as the vertical scale.</p>
      <div class="controls"><label>Period (s) <output></output><input type="range" min="0.8" max="2.4" step="0.2" value="1.6" aria-label="Oscillation period"></label></div>
      <canvas width="510" height="238" aria-label="Normalised displacement and velocity against time"></canvas><p class="muted" data-graph-summary aria-live="polite"></p></section>`;
    if (type === "stars") return `<section class="panel lab" data-lab="stars"><h2>Read an H–R diagram</h2>
      <p>Temperature decreases to the right. Luminosity increases upwards on a logarithmic scale.</p>
      <div class="controls"><label>Compare stars<select><option value="sun">Sun-like star</option><option value="giant">Cool giant</option><option value="dwarf">Hot white dwarf</option></select></label></div>
      <canvas width="510" height="238" aria-label="Hertzsprung–Russell diagram"></canvas><p class="muted" data-graph-summary aria-live="polite"></p></section>`;
    const viscosity = type === "viscosity";
    return `<section class="panel lab" data-lab="${type}"><h2>${viscosity ? "Explore terminal speed" : "Explore a motion graph"}</h2>
      <p>${viscosity ? "Keep the sphere and liquid densities fixed. Change viscosity and compare the approach to terminal speed." : "The object starts from rest at zero displacement. Change its acceleration and compare the three graphs."}</p>
      <div class="controls">${viscosity ? "" : '<label>Graph <select aria-label="Graph"><option value="velocity">Velocity–time</option><option value="acceleration">Acceleration–time</option><option value="displacement">Displacement–time</option></select></label>'}<label>${viscosity ? "Viscosity (Pa s)" : "Acceleration (m s⁻²)"} <output></output><input type="range" min="${viscosity ? 0.2 : -4}" max="${viscosity ? 1.8 : 4}" step="0.1" value="${viscosity ? 0.6 : 2}" aria-label="${viscosity ? "Viscosity" : "Acceleration"}"></label></div>
      <canvas width="510" height="238" aria-label="Velocity versus time graph"></canvas><p class="muted" data-graph-summary aria-live="polite"></p></section>`;
  }
  function drawLab(panel) {
    if (panel.dataset.lab === "stars") return drawStars(panel);
    if (panel.dataset.lab === "oscillation") return drawOscillation(panel);
    const viscous = panel.dataset.lab === "viscosity";
    const mode = panel.querySelector("select")?.value ?? "velocity";
    const value = Number(panel.querySelector("input").value);
    const canvas = panel.querySelector("canvas");
    canvas.width = Math.max(160, Math.min(510, panel.clientWidth - 40));
    const ctx = canvas.getContext("2d");
    const x = 54, end = canvas.width - 18, base = viscous ? 179 : 118;
    const map = viscous ? 1200 : {velocity:3.3, acceleration:19, displacement:1.1}[mode];
    const terminal = 2 * (0.001 ** 2) * 9.81 * 6540 / (9 * value);
    const tau = 7800 * 2 * (0.001 ** 2) / (9 * value);
    const duration = viscous ? 0.035 : 6;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#777";
    ctx.beginPath(); ctx.moveTo(x, 32); ctx.lineTo(x, 207); ctx.moveTo(x, base); ctx.lineTo(end, base); ctx.stroke();
    ctx.fillStyle = graphInk; ctx.font = "13px sans-serif";
    ctx.fillText({velocity:"v / m s⁻¹", acceleration:"a / m s⁻²", displacement:"s / m"}[mode], 12, 22);
    ctx.fillText("t / s", end - 12, base + 38);
    canvas.setAttribute("aria-label", mode + " versus time graph");
    for (const t of [0, duration / 2, duration]) {
      const tx = x + t / duration * (end - x - 7);
      ctx.beginPath(); ctx.moveTo(tx, base - 4); ctx.lineTo(tx, base + 4); ctx.stroke();
      ctx.fillText(String(Number(t.toPrecision(3))), tx - (viscous ? 20 : 3), base + 19);
    }
    const ticks = {velocity:[-20,-10,10,20], acceleration:[-4,-2,2,4], displacement:[-60,-30,30,60]};
    for (const v of viscous ? [.02, .04, .06, .08] : ticks[mode]) {
      const vy = base - v * map;
      ctx.beginPath(); ctx.moveTo(x - 4, vy); ctx.lineTo(x + 4, vy); ctx.stroke();
      ctx.fillText(String(v), 13, vy + 4);
    }
    if (mode === "acceleration") {
      ctx.fillStyle = "#bcbcbc68";
      ctx.fillRect(x, Math.min(base, base - value * map), end - x - 7, Math.abs(value * map));
    }
    const ordinate = t => viscous ? terminal * (1 - Math.exp(-t / tau)) :
      mode === "acceleration" ? value : mode === "displacement" ? 0.5 * value * t * t : value * t;
    ctx.strokeStyle = graphAccent; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const t = i / 100 * duration;
      const y = base - ordinate(t) * map;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x + i / 100 * (end - x - 7), y);
    }
    ctx.stroke();
    panel.querySelector("output").textContent = value.toFixed(1);
    panel.querySelector("[data-graph-summary]").textContent = viscous
      ? `Model terminal speed: ${terminal.toFixed(3)} m s⁻¹. Lower viscosity gives a higher terminal speed.`
      : mode === "acceleration" ? `The signed area gives a velocity change of ${(6 * value).toFixed(1)} m s⁻¹ over 6 s.`
        : mode === "displacement" ? `Displacement at 6 s: ${(18 * value).toFixed(1)} m. The tangent gradient gives velocity.`
          : `Gradient: ${value.toFixed(1)} m s⁻². Velocity at 6 s: ${(6 * value).toFixed(1)} m s⁻¹.`;
  }
  function drawOscillation(panel) {
    const period = Number(panel.querySelector("input").value);
    const canvas = panel.querySelector("canvas");
    canvas.width = Math.min(510, panel.clientWidth - 40);
    const ctx = canvas.getContext("2d");
    const x0 = 40, w = canvas.width - 58, y0 = 111;
    ctx.strokeStyle = "#777";
    ctx.beginPath(); ctx.moveTo(x0, 30); ctx.lineTo(x0, 185); ctx.moveTo(x0, y0); ctx.lineTo(x0 + w, y0); ctx.stroke();
    ctx.fillStyle = graphInk; ctx.font = "13px sans-serif";
    ctx.fillText("+1", 17, y0 - 55); ctx.fillText("0", 20, y0 + 5); ctx.fillText("−1", 17, y0 + 65);
    for (let t = 1; t <= 4; t++) {
      const x = x0 + t * w / 4;
      ctx.fillText(String(t), x - 4, y0 + 18);
    }
    ctx.fillText("time / s", canvas.width - 61, 184);
    for (const [wave, color, text, legendY] of [
      [Math.cos, graphInk, "Displacement / peak", 206],
      [phase => -Math.sin(phase), graphAccent, "Velocity / peak (dashed)", 225],
    ]) {
      ctx.strokeStyle = color; ctx.lineWidth = 2.3; ctx.setLineDash(legendY === 225 ? [6,4] : []); ctx.beginPath();
      for (let i = 0; i <= 160; i++) {
        const time = i / 40, x = x0 + time * w / 4;
        const y = y0 - 62 * wave(2 * Math.PI * time / period);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke(); ctx.fillStyle = color; ctx.fillText(text, x0, legendY);
    }
    panel.querySelector("output").textContent = period.toFixed(1);
    panel.querySelector("[data-graph-summary]").textContent =
      `At release, displacement is greatest and velocity is zero. A quarter-period later (${(period/4).toFixed(2)} s), the mass crosses equilibrium with peak speed.`;
  }
  function drawStars(panel) {
    const canvas = panel.querySelector("canvas");
    canvas.width = Math.min(510, panel.clientWidth - 40);
    const ctx = canvas.getContext("2d"), x0 = 56, w = canvas.width - 74, base = 181;
    const x = temp => x0 + w * Math.log10(32000 / temp) / Math.log10(32000 / 2800);
    const y = bright => base - (Math.log10(bright) + 4) * 15.7;
    const selected = panel.querySelector("select").value;
    const stars = {
      sun: [5800, 1, "Sun-like star: near the middle of the main sequence, with luminosity close to the Sun’s."],
      giant: [3600, 1000, "Cool giant: bright despite its cool surface because its emitting area is large."],
      dwarf: [12500, .012, "Hot white dwarf: faint despite its high surface temperature because its emitting area is small."],
    };
    ctx.strokeStyle = "#777"; ctx.beginPath(); ctx.moveTo(x0, 32); ctx.lineTo(x0, base); ctx.lineTo(x0+w, base);ctx.stroke();
    ctx.font = "13px sans-serif"; ctx.fillStyle = graphInk;
    ctx.fillText("L / solar luminosity", 9, 21);
    for (const [tick,label] of [[1e-4,"10⁻⁴"],[.01,"10⁻²"],[1,"1"],[100,"10²"],[10000,"10⁴"]]) ctx.fillText(label, 14, y(tick) + 4);
    for (const t of [30000,6000,3000]) ctx.fillText(String(t), x(t) - 20, 200);
    ctx.fillText("Surface temperature / K", x0 + 4, 224);
    const band = [[29000,14000],[18000,1100],[10000,43],[5800,1],[4100,.12],[3000,.004]];
    ctx.strokeStyle = "#aaa"; ctx.lineWidth=6;ctx.beginPath();
    band.forEach(([t,b], i) => {if(i===0)ctx.moveTo(x(t),y(b));else ctx.lineTo(x(t),y(b));});ctx.stroke();
    const [temperature, brightness, description] = stars[selected];
    ctx.fillStyle=graphInk;ctx.beginPath();ctx.arc(x(temperature),y(brightness),6,0,2*Math.PI);ctx.fill();
    panel.querySelector("[data-graph-summary]").textContent = description;
  }
  function plan() {
    if (student) return header("WPH11", "6-day study plan") +
      '<a class="button primary" href="../index.html#plan/physics">Open the Physics study plan</a>';
    const schedule = window.studyNavigation.sixDayGroups(days);
    return header("WPH11 \u00b7 Materials", "6-day study plan") +
      `<div class="day-grid">${schedule.map((sessions,index) => `<article class="panel day">
        <p class="eyebrow">Day ${index + 1}</p>
        ${sessions.map(day => `<section><h2>${escape(day.title)}</h2><p>${escape(day.work)}</p>
          <div class="resources">${day.ids.map(id => link("lesson/" + id, byId.get(id).title)).join("")}</div></section>`).join("")}
        ${index === 5 ? '<a href="notes/chapter-2.pdf#page=16">Materials practice papers (PDF)</a>' : ""}
        <label><input type="checkbox" data-day="sprint-${index}" ${state.days["sprint-" + index] ? "checked" : ""}>Day ${index + 1} complete</label>
      </article>`).join("")}</div>`;
  }
  function practice(selected) {
    const unit = units.find(item => item.id === selected) || units[0];
    const eligible = lessons.filter(lesson => lesson.unit === unit.id && lesson.check);
    return header("Practice", "Guided question drills", "Try an answer, reveal a hint, then compare your working with the solution.") +
      `<div class="controls quiz-menu"><label>Unit<select id="drill-unit">${units.map(item => `<option value="${item.id}" ${item.id === unit.id ? "selected" : ""}>${item.id} · ${escape(item.title)}</option>`).join("")}</select></label></div>
      <div class="stack">${eligible.map(lesson => `<div>${link("lesson/" + lesson.id, lesson.title)}${checkCard(lesson)}</div>`).join("")}</div>`;
  }
  function formulas() {
    const entries = lessons.flatMap(lesson => lesson.formulas.map(value => ({ lesson, value })));
    return header("Reference", "Formula library", "Find an equation by its lesson. Open the lesson to see when and how to use it.") +
      `<div class="controls"><label>Search by topic <input type="search" id="formula-search" placeholder="e.g. momentum"></label></div>
      <p id="formula-result" role="status"></p><div class="formula-list">${entries.map(({ lesson, value }) => `<div class="panel formula-item" data-topic="${escape(lesson.title.toLowerCase())}">${link("lesson/" + lesson.id, lesson.title)}${formula(value)}</div>`).join("")}</div>`;
  }
  function render() {
    const [route, id] = (location.hash.slice(1) || "home").split("/");
    document.querySelectorAll("nav a").forEach(anchor => {
      if (anchor.getAttribute("href") === "#" + route ||
          (route === "watch" && anchor.getAttribute("href") === "../index.html#videos/physics") ||
          (anchor.getAttribute("href") === "#home" && ["lesson","chapter","unit"].includes(route))) anchor.setAttribute("aria-current", "page");
      else anchor.removeAttribute("aria-current");
    });
    if (route === "watch" && byId.has(id) && window.watchLessonVideo?.(main, byId.get(id), lessons, paragraph)) return;
    if (route === "lesson" && byId.has(id)) {
      const chapter = chapterFor(id);
      if (chapter) window.studyProgress.recordChapter("physics", chapter.id);
      state.recent = id; save(); main.innerHTML = lessonPage(byId.get(id));
    } else if (route === "chapter" && chapters.some(chapter => chapter.id === id)) {
      main.innerHTML = chapterPage(chapters.find(chapter => chapter.id === id));
    } else if (route === "unit" && units.some(unit => unit.id === id)) {
      main.innerHTML = unitPage(units.find(unit => unit.id === id));
    } else if (route === "plan") main.innerHTML = plan();
    else if (route === "practice") main.innerHTML = practice(id);
    else if (route === "formulas") main.innerHTML = formulas();
    else main.innerHTML = home();
    main.querySelectorAll("[data-lab]").forEach(drawLab);
    if (student) window.physicsSimulations.mount(main);
  }
  function parseNumber(value) {
    const normalized = value.trim().replace(/−/g, "-").replace(/,/g, "")
      .replace(/\s*[x×]\s*10\s*\^?\s*([+-]?\d+)/i, "e$1");
    if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(normalized)) return Number(normalized);
    const fraction = normalized.match(/^([+-]?\d+(?:\.\d+)?)\s*\/\s*([+-]?\d+(?:\.\d+)?)$/);
    return fraction && Number(fraction[2]) !== 0 ? Number(fraction[1]) / Number(fraction[2]) : NaN;
  }
  main.addEventListener("submit", event => {
    if (!event.target.matches(".answer-form")) return;
    event.preventDefault();
    const form = event.target;
    const check = byId.get(form.dataset.id).check;
    const raw = form.elements.answer.value.trim();
    const status = form.querySelector(".feedback");
    const number = parseNumber(raw);
    const correct = check.choices ? raw !== "" && Number(raw) === check.answer
      : Number.isFinite(number) && Math.abs(number - check.answer) <= (check.tolerance ?? Math.max(Math.abs(check.answer) * .015, .000000000001));
    status.dataset.state = correct ? "correct" : "incorrect";
    status.textContent = correct ? "Correct. Compare your method with the worked solution." :
      !check.choices && !Number.isFinite(number) ? "Enter a number only, such as 0.25, 1/4, or 2.5e-1." :
        "Try again. Reveal a hint and check the quantities or units you used.";
  });
  main.addEventListener("click", event => {
    const complete = event.target.closest("[data-complete]");
    if (complete) {
      const id = complete.dataset.complete;
      state.complete[id] = !state.complete[id]; save();
      complete.setAttribute("aria-pressed", String(state.complete[id]));
      complete.textContent = state.complete[id] ? "Mark as unfinished" : "Mark complete";
    }
    const button = event.target.closest("[data-hint]");
    if (button) {
      if (button.getAttribute("aria-disabled") === "true") return;
      const form = button.closest("form");
      const hints = byId.get(form.dataset.id).check.hints;
      let index = Number(button.dataset.index || 0);
      const box = form.querySelector(".hint");
      box.hidden = false;
      box.innerHTML = paragraph(hints[index]);
      index++;
      button.dataset.index = index;
      button.textContent = index < hints.length ? "Next hint" : "All hints shown";
      button.setAttribute("aria-disabled", String(index >= hints.length));
    }
  });
  main.addEventListener("change", event => {
    if (event.target.matches("[data-day]")) { state.days[event.target.dataset.day] = event.target.checked; save(); }
    if (event.target.id === "drill-unit") location.hash = "practice/" + event.target.value;
    if (event.target.closest('[data-lab="stars"]')) drawLab(event.target.closest("[data-lab]"));
  });
  main.addEventListener("input", event => {
    const lab = event.target.closest("[data-lab]");
    if (lab) drawLab(lab);
    if (event.target.id === "formula-search") {
      const query = event.target.value.toLowerCase().trim();
      let total = 0;
      main.querySelectorAll("[data-topic]").forEach(row => {
        row.hidden = !row.dataset.topic.includes(query); if (!row.hidden) total++;
      });
      main.querySelector("#formula-result").textContent = total ? `${total} equations` : "No matching topics.";
    }
  });
  main.addEventListener("toggle", event => {
    if (event.target.matches(".notebook-extra-graph[open]")) drawLab(event.target.querySelector("[data-lab]"));
  }, true);
  window.addEventListener("hashchange", () => {
    if (location.hash === "#main") { main.focus(); return; }
    render(); window.scrollTo(0, 0); main.focus();
  });
  document.querySelector(".skip").addEventListener("click", event => {
    event.preventDefault();
    main.scrollIntoView();
    main.focus({ preventScroll: true });
  });
  window.addEventListener("resize", () => main.querySelectorAll("[data-lab]").forEach(drawLab));
  render();
})();

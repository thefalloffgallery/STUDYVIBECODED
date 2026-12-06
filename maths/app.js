(() => {
  "use strict";
  const { units, lessons, days, resources, book } = window.pureMathsCourse;
  const main = document.querySelector("main");
  const student = document.body.hasAttribute("data-student");
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const storageKey = "pure-maths-1-study-room-v1";
  const emptyState = { complete: {}, days: {}, recent: "", review: {} };
  let state = emptyState;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (saved && saved.complete && saved.days) state = saved;
  } catch {}
  state.review ||= {};
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
  }

  const { escape, paragraph, stepReveal, example:equationExample, examples, groups } = window.studyEquations;
  const link = (hash, title, kind = "") => `<a class="${kind}" href="#${hash}">${escape(title)}</a>`;
  const lessonLink = lesson => `<a class="lesson-link" href="#lesson/${lesson.id}"><span>${escape(lesson.title)}</span>${state.complete[lesson.id] ? "<small>Completed</small>" : ""}</a>`;
  const header = (code, title, caption = "") => `<header class="page-head"><div class="eyebrow">${escape(code)}</div><h1>${escape(title)}</h1>${caption ? `<p class="lead">${escape(caption)}</p>` : ""}</header>`;
  const progressCount = () => lessons.filter(lesson => state.complete[lesson.id]).length;
  const markNames = { M1: "Method mark", A1: "Accuracy mark", B1: "Independent mark" };
  const markingGuide = '<dl class="mark-guide"><div><dt>M1</dt><dd>Show a valid method and apply it to the question.</dd></div>' +
    '<div><dt>A1</dt><dd>Earn the relevant method mark and give the accurate result required by the scheme.</dd></div>' +
    '<div><dt>B1</dt><dd>Give the required result, statement or feature to earn an independent mark.</dd></div></dl>';

  function home() {
    const done = progressCount();
    const recent = byId.get(state.recent) || lessons[0];
    const currentChapter = window.studyProgress.read("maths").chapter;
    const recentChapter = book.findIndex(chapter => currentChapter === undefined ? chapter.ids.includes(state.recent) : chapter.id === currentChapter);
    const resume = recentChapter >= 0 && !book[recentChapter].ids.includes(state.recent)
      ? link("chapter/" + book[recentChapter].id, "Open current chapter", "button primary")
      : link("lesson/" + recent.id, done || state.recent ? "Continue studying" : "Start learning", "button primary");
    return `<section class="hero"><div><p class="eyebrow">WMA11/01 · PURE MATHEMATICS 1</p><h1>Learn Pure Maths 1.<br>One step at a time.</h1>
      <p class="lead">Read a lesson, work through an example, and check your answer with hints when you get stuck.</p>
      <div class="actions">${resume}${student ? '<a class="button" href="../index.html#plan/maths">Follow the 6-day plan</a>' : link("plan", "Follow the 6-day plan", "button")}</div></div>
      <div class="hero-aside"><h2>Your course progress</h2><p><strong>${done} of ${lessons.length}</strong> lessons completed</p><progress value="${done}" max="${lessons.length}" aria-label="Completed lessons"></progress>
      ${recentChapter >= 0 ? `<p>Current chapter · ${link("chapter/" + book[recentChapter].id, "Chapter " + (recentChapter + 1) + " · " + book[recentChapter].title)}</p>` : ""}</div></section>
      <section class="section"><h2>Chapters in textbook order</h2><div class="unit-grid">${book.map((chapter, index) => {
        const completed = chapter.ids.filter(id => state.complete[id]).length;
        const current = index === recentChapter;
        return `<a class="unit-card" href="#chapter/${chapter.id}" ${current ? 'data-current-chapter' : ""}><span class="code">Chapter ${index + 1}</span><h3>${escape(chapter.title)}</h3><span class="muted">${completed} / ${chapter.ids.length} lessons complete${current ? " · Current chapter" : ""}</span></a>`;
      }).join("")}</div></section>
      <section class="section"><h2>Study resources</h2><div class="resources">${link("formulas", "Equation practice and formula library")}${link("coach", "Problem coach")}${link("exam", student ? "Practice exam and marking" : "Past paper and marking")}${resources.slice(3).map(item => `<a href="${escape(item.url)}">${escape(item.title)}</a>`).join("")}</div></section>`;
  }
  function unitPage(unit) {
    return link("home", "All topics", "crumb") + header(unit.id, unit.title, unit.desc) +
      `<div class="lesson-grid">${lessons.filter(lesson => lesson.unit === unit.id).map(lessonLink).join("")}</div>`;
  }
  function chapterPage(chapter) {
    const completed = chapter.ids.filter(id => state.complete[id]).length;
    return link("home", "All chapters", "crumb") + header("Chapter " + (book.indexOf(chapter) + 1), chapter.title, completed + " / " + chapter.ids.length + " lessons complete") +
      `<div class="lesson-grid">${chapter.ids.map(id => lessonLink(byId.get(id))).join("")}</div>`;
  }
  function checkCard(lesson, kind = "core") {
    const check = kind === "bridge" ? lesson.bridge.check : lesson.check;
    if (!check) return "";
    const { prompt, unit, choices } = check;
    const input = choices
      ? `<fieldset class="answer-options"><legend>Choose your answer</legend>${choices.map((choice, index) => `<label><input type="radio" name="answer" value="${index}" required><span>${paragraph(choice)}</span></label>`).join("")}</fieldset>`
      : `<label>Your answer${unit ? ` (${escape(unit)})` : ""}<input name="answer" type="text" inputmode="text" autocomplete="off" required></label>`;
    return `<section class="panel"><h2>Check your understanding</h2><p>${paragraph(prompt)}</p>
      ${choices ? "" : "<p class=\"muted\">Enter a value without units. Decimals, fractions, e-notation and forms such as pi/3 are accepted.</p>"}
      <form class="answer-form" data-id="${lesson.id}" data-kind="${kind}"><div class="controls">${input}<button class="primary" type="submit">Check answer</button><button type="button" data-hint>Show a hint</button></div>
      <p class="feedback" role="status" aria-live="polite"></p><p class="hint" aria-live="polite" hidden></p>
      <details><summary>See every worked step</summary><ol>${check.hints.map(step => `<li>${paragraph(step)}</li>`).join("")}<li><p>${paragraph(check.solution)}</p></li></ol></details></form></section>`;
  }
  function examWorking({ prompt, cue, paths, check, trap }) {
    return `<section class="panel exam-working" data-exam-working>
      <h2 tabindex="-1">Work through an exam-style question</h2>
      <p class="exam-prompt">${paragraph(prompt)}</p>
      <details class="start-hint"><summary>Stuck? Get a first move</summary><p>${paragraph(cue)}</p></details>
      <p class="muted">Try a line on paper, then reveal one step at a time. The marks are examples of how working can be credited.</p>
      <details><summary>What do M1, A1 and B1 mean?</summary>${markingGuide}</details>
      ${paths.map(({title, when, steps}, pathIndex) => `<details class="method-path" ${pathIndex === 0 ? "open" : ""}>
        <summary>${escape(title)}</summary><p>${paragraph(when)}</p>
        ${stepReveal(steps.map(({work, why, mark}) =>
          `<p class="method-work">${mark ? `<span class="method-mark" aria-label="${mark} ${markNames[mark]}">${mark}</span> ` : ""}${paragraph(work)}</p>
          <p class="muted step-reason">${paragraph(why)}</p>`))}
      </details>`).join("")}
      <details class="method-check"><summary>Check your working and avoid a common slip</summary>
        <p><strong>Check.</strong> ${paragraph(check)}</p><p><strong>Watch for.</strong> ${paragraph(trap)}</p></details>
    </section>`;
  }
  function equationPanel(lesson) {
    return `<section class="panel" data-equation-panel><h2 data-equation-heading tabindex="-1">Equation practice</h2>
      <p class="muted">Try each question, then reveal the worked solution one step at a time.</p>
      ${examples(lesson)}</section>`;
  }
  function lessonPage(lesson) {
    const chapter = book.find(item => item.ids.includes(lesson.id));
    const today = student ? window.studyNavigation?.fromPlan(lesson.id) : null;
    const next = today ? byId.get(today.next) : lessons[lessons.indexOf(lesson) + 1];
    const back = today ? `<a class="button" href="${today.back}">Back to today’s plan</a>` : "";
    const backLink = today ? `<a class="lesson-plan-return" href="${today.back}">Back to today’s plan</a>` : "";
    const nextAction = next ? link("lesson/" + next.id, today ? "Next in today’s plan" : "Next lesson", "button")
      : today ? "" : link("chapter/" + chapter.id, "Back to chapter", "button");
    const progress = `<section class="panel lesson-progress"><h2>Your progress</h2><p>${state.complete[lesson.id] ? "You’ve completed this lesson." : "Mark this lesson complete when you can explain the idea and solve the check."}</p>
      <div class="actions"><button type="button" data-complete="${lesson.id}" aria-pressed="${Boolean(state.complete[lesson.id])}">${state.complete[lesson.id] ? "Mark as unfinished" : "Mark complete"}</button>${nextAction}${back}</div></section>`;
    const toolbar = student
      ? '<div class="exam-jump lesson-toolbar"><button type="button" data-video-jump>Video help</button><button type="button" class="primary" data-exam-jump>Lesson exam</button></div>'
      : '<div class="exam-jump"><button type="button" data-video-jump>Video help</button><button type="button" data-equation-jump>Start equation practice</button><button type="button" data-working-jump>Show exam-style working</button><button type="button" data-exam-jump>Go to lesson exam</button></div>';
    return '<div class="lesson-breadcrumbs">' + link("chapter/" + chapter.id, "Chapter " + (book.indexOf(chapter) + 1) + " · " + chapter.title, "crumb") + backLink + '</div>' +
      header("WMA11/01 · " + lesson.id.replace("p1-", "").replace("-", "."), lesson.title) + toolbar +
      `<div class="lesson-layout"><div class="stack"><section class="panel"><h2>Learn the idea</h2>${lesson.teach.map(text => `<p>${paragraph(text)}</p>`).join("")}</section>
        ${lesson.example?.length
        ? `<section class="panel lesson-example"><h2>Worked example</h2><p>${paragraph(lesson.example[0])}</p><ol>${lesson.example.slice(1).map(text => `<li>${paragraph(text)}</li>`).join("")}</ol></section>` : ""}
        ${window.lessonVideo?.(lesson.id) || ""}
        ${equationPanel(lesson)}
        ${examWorking(lesson.examMethod)}
        ${lesson.extension ? `<section class="panel"><h2>Try another problem</h2><p>${paragraph(lesson.extension.prompt)}</p><details><summary>Check the method</summary><p>${paragraph(lesson.extension.solution)}</p></details></section>` : ""}
        ${lesson.bridge ? `<section class="panel" id="exam-bridge"><p class="eyebrow">Link two methods</p><h2>${escape(lesson.bridge.title)}</h2><ol>${lesson.bridge.steps.map(text => `<li>${paragraph(text)}</li>`).join("")}</ol></section>${checkCard(lesson, "bridge")}` : ""}
        ${window.lessonExams.render(lesson, paragraph)}${student ? progress : ""}</div>
        <aside class="stack">
        ${lesson.terms?.length ? `<section class="panel"><h2>Key terms</h2><ul>${lesson.terms.map(text => `<li>${paragraph(text)}</li>`).join("")}</ul></section>` : ""}
        ${student ? "" : progress}</aside></div>`;
  }
  function plan() {
    if (student) return header("WMA11/01", "6-day study plan") +
      '<a class="button primary" href="../index.html#plan/maths">Open the Maths study plan</a>';
    const schedule = window.studyNavigation.sixDayGroups(days);
    return header("WMA11/01 \u00b7 Revision sprint", "6-day study plan") +
      `<div class="day-grid">${schedule.map((sessions,index) => `<article class="panel day">
        <p class="eyebrow">Day ${index + 1}</p>
        ${sessions.map(day => `<section><h2>${escape(day.title)}</h2><p>${escape(day.work)}</p>
          <div class="resources">${day.ids.map(id => link("lesson/" + id, byId.get(id).title)).join("")}</div></section>`).join("")}
        ${sessions.some(day => day.ids.length) ? `<section class="plan-equations"><h3>Equation practice for today</h3>${groups(sessions.flatMap(day => day.ids).map(id => byId.get(id)))}</section>` : ""}
        ${index === 5 ? link("exam", "Past paper and marking") + " " + link("review", "My mistake review") : ""}
        <label><input type="checkbox" data-day="sprint-${index}" ${state.days["sprint-" + index] ? "checked" : ""}>Day ${index + 1} complete</label>
      </article>`).join("")}</div>`;
  }
  function practice(selected) {
    const unit = units.find(item => item.id === selected) || units[0];
    const eligible = lessons.filter(lesson => lesson.unit === unit.id && lesson.check);
    return header("Practice", "Guided question drills", "Try an answer, reveal a hint, then compare your working with the solution.") +
      `<div class="resources">${link("review", "My mistake review")}</div>` +
      `<div class="controls quiz-menu"><label>Topic<select id="drill-unit">${units.map(item => `<option value="${item.id}" ${item.id === unit.id ? "selected" : ""}>${item.id} · ${escape(item.title)}</option>`).join("")}</select></label></div>
      <section class="panel"><h2>Equation practice for this topic</h2>${groups(eligible)}</section>
      <div class="stack section">${eligible.map(lesson => `<div>${link("lesson/" + lesson.id, lesson.title)}${checkCard(lesson)}</div>`).join("")}</div>`;
  }
  function review() {
    const missed = lessons.filter(lesson => state.review[lesson.id] || state.review[lesson.id + ":bridge"]);
    return header("Practice", "My mistake review", "Redo checks you missed here. A correct answer clears the lesson from this list.") +
      (missed.length ? `<div class="lesson-grid">${missed.map(lesson => link("practice-lesson/" + lesson.id, lesson.title, "lesson-link")).join("")}</div>` :
        `<div class="panel"><p>Missed checks will appear here when you enter an answer.</p>${link("practice", "Try a practice check", "button")}</div>`);
  }
  function practiceLesson(lesson) {
    return link("review", "My mistake review", "crumb") + header("Practice", lesson.title) +
      `<div class="stack">${checkCard(lesson)}${lesson.bridge ? checkCard(lesson, "bridge") : ""}${equationPanel(lesson)}</div>`;
  }
  function formulas() {
    const entries = lessons.flatMap(lesson => lesson.formulas.map((value, index) => ({ lesson, value, exercise:lesson.equationPractice[index] })));
    return header("Reference", "Formula library", "Find an equation by its lesson. Open the lesson to see when and how to use it.") +
      `<div class="controls"><label>Search by topic <input type="search" id="formula-search" placeholder="e.g. quadratic"></label></div>
      <p id="formula-result" role="status"></p><div class="formula-list">${entries.map(({ lesson, value, exercise }) => `<div class="panel formula-item" data-topic="${escape(lesson.title.toLowerCase())}">${link("lesson/" + lesson.id, lesson.title)}${equationExample(value, exercise)}</div>`).join("")}</div>`;
  }
  function exam() {
    if (student) return header("WMA11/01", "Full practice exam", "Allow 90 minutes for 75 marks. Write your working on paper or in the answer box. You can self-mark with the worked solutions after finishing.") +
      '<a class="button primary" href="../finished.html?subject=maths&mode=exam">Open the Maths practice exam</a>';
    return header("WMA11/01", "Sit a past paper", "Allow 90 minutes, use the permitted calculator and show all working. Total: 75 marks.") +
      `<div class="stack"><section class="panel"><h2>October 2024</h2><p>Open the question paper first. Write your work on paper and circle any answers you’re unsure about.</p>
      <div class="resources"><a href="${resources[0].url}">Question paper</a></div>
      <details><summary>Mark your attempt</summary><p>Match each line of your working to the official scheme. Check any dependencies and follow-through instructions for that question. Note the first line where you lost a mark, then try the question again.</p>
      ${markingGuide}
      <p><strong>Look for dM1 and ft.</strong> A dependent method mark requires an earlier mark named in the scheme. Follow-through may credit correct working from an earlier answer when the scheme allows it.</p>
      <p><strong>When the question says “show that”.</strong> Start from the given information and write the steps that lead to the printed result.</p>
      <div class="resources"><a href="${resources[1].url}">Mark scheme</a><a href="${resources[2].url}">Grade boundaries</a></div></details>
      </section></div>`;
  }
  function render() {
    const [route, id] = (location.hash.slice(1) || "home").split("/");
    document.querySelectorAll("nav a").forEach(anchor => {
      if (anchor.getAttribute("href") === "#" + route ||
          (route === "watch" && anchor.getAttribute("href") === "../index.html#videos/maths") ||
          (anchor.getAttribute("href") === "#home" && ["lesson","chapter","unit"].includes(route))) anchor.setAttribute("aria-current", "page");
      else anchor.removeAttribute("aria-current");
    });
    if (route === "watch" && byId.has(id) && window.watchLessonVideo?.(main, byId.get(id), lessons, paragraph)) return;
    if (route === "lesson" && byId.has(id)) {
      window.studyProgress.recordChapter("maths", book.find(chapter => chapter.ids.includes(id))?.id ?? null);
      state.recent = id; save(); main.innerHTML = lessonPage(byId.get(id));
    } else if (route === "chapter" && book.some(chapter => chapter.id === id)) {
      main.innerHTML = chapterPage(book.find(chapter => chapter.id === id));
    } else if (route === "unit" && units.some(unit => unit.id === id)) {
      main.innerHTML = unitPage(units.find(unit => unit.id === id));
    } else if (route === "plan") main.innerHTML = plan();
    else if (route === "practice") main.innerHTML = practice(id);
    else if (route === "formulas") main.innerHTML = formulas();
    else if (route === "coach") main.innerHTML = window.mathCoach.page();
    else if (route === "exam") main.innerHTML = exam();
    else if (route === "review") main.innerHTML = review();
    else if (route === "practice-lesson" && byId.has(id)) main.innerHTML = practiceLesson(byId.get(id));
    else main.innerHTML = home();
    if (route === "coach") window.mathCoach.mount(main);
  }
  function parseNumber(value) {
    const normalized = value.trim().replace(/−/g, "-").replace(/,/g, "")
      .replace(/\s*[x×]\s*10\s*\^?\s*([+-]?\d+)/i, "e$1");
    if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(normalized)) return Number(normalized);
    const radians = normalized.replace(/\s+/g,"").match(/^([+-]?(?:\d+(?:\.\d+)?)?)\*?(?:pi|π)(?:\/([+-]?\d+(?:\.\d+)?))?$/i);
    if (radians && Number(radians[2] ?? 1) !== 0) {
      const coefficient = radians[1] === "-" ? -1 : radians[1] === "+" || !radians[1] ? 1 : Number(radians[1]);
      return coefficient * Math.PI / Number(radians[2] ?? 1);
    }
    const fraction = normalized.match(/^([+-]?\d+(?:\.\d+)?)\s*\/\s*([+-]?\d+(?:\.\d+)?)$/);
    return fraction && Number(fraction[2]) !== 0 ? Number(fraction[1]) / Number(fraction[2]) : NaN;
  }
  const checkFor = form => form.dataset.kind === "bridge"
    ? byId.get(form.dataset.id).bridge.check : byId.get(form.dataset.id).check;
  main.addEventListener("submit", event => {
    if (!event.target.matches(".answer-form")) return;
    event.preventDefault();
    const form = event.target;
    const check = checkFor(form);
    const raw = form.elements.answer.value.trim();
    const status = form.querySelector(".feedback");
    const number = parseNumber(raw);
    const correct = check.choices ? raw !== "" && Number(raw) === check.answer
      : Number.isFinite(number) && Math.abs(number - check.answer) <= (check.tolerance ?? Math.max(Math.abs(check.answer) * .015, .000000000001));
    status.dataset.state = correct ? "correct" : "incorrect";
    if (check.choices || Number.isFinite(number)) {
      const key = form.dataset.id + (form.dataset.kind === "bridge" ? ":bridge" : "");
      if (correct) delete state.review[key];
      else state.review[key] = true;
      save();
    }
    status.textContent = correct ? "Correct. Compare your method with the worked solution." :
      !check.choices && !Number.isFinite(number) ? "Try a format such as 0.25, 1/4, 2.5e-1, or pi/3." :
        "Try again. Reveal a hint and check your first step, signs and any restrictions on the answer.";
  });
  main.addEventListener("click", event => {
    if (event.target.closest("[data-working-jump]")) {
      const heading = main.querySelector("[data-exam-working] h2");
      heading.scrollIntoView({block:"start"});
      heading.focus({preventScroll:true});
    }
    if (event.target.closest("[data-equation-jump]")) {
      const heading = main.querySelector("[data-equation-heading]");
      heading.scrollIntoView({block:"start"});
      heading.focus({preventScroll:true});
    }
    const complete = event.target.closest("[data-complete]");
    if (complete) {
      const id = complete.dataset.complete;
      state.complete[id] = !state.complete[id]; save();
      complete.setAttribute("aria-pressed", String(state.complete[id]));
      complete.textContent = state.complete[id] ? "Mark as unfinished" : "Mark complete";
      complete.closest(".panel").querySelector("p").textContent = state.complete[id]
        ? "You’ve completed this lesson." : "Mark this lesson complete when you can explain the idea and solve the check.";
    }
    const button = event.target.closest("[data-hint]");
    if (button) {
      if (button.getAttribute("aria-disabled") === "true") return;
      const form = button.closest("form");
      const hints = checkFor(form).hints;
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
  });
  main.addEventListener("input", event => {
    if (event.target.id === "formula-search") {
      const query = event.target.value.toLowerCase().trim();
      let total = 0;
      main.querySelectorAll("[data-topic]").forEach(row => {
        row.hidden = !row.dataset.topic.includes(query); if (!row.hidden) total++;
      });
      main.querySelector("#formula-result").textContent = total ? `${total} equations` : "No matching topics.";
    }
  });
  window.addEventListener("hashchange", () => {
    if (location.hash === "#main") { main.focus(); return; }
    render(); window.scrollTo(0, 0); main.focus({preventScroll:true});
  });
  document.querySelector(".skip").addEventListener("click", event => {
    event.preventDefault();
    main.scrollIntoView();
    main.focus({ preventScroll: true });
  });
  render();
})();

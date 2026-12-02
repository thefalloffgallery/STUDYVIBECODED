(() => {
  "use strict";
  const { lessons, questions, papers } = window.finishedData;
  const lessonById = new Map(lessons.map(item => [item.id, item]));
  const questionById = new Map(questions.map(item => [item.id, item]));
  const paperById = new Map(papers.map(item => [item.id, item]));
  const main = document.querySelector("main");
  const subjectOnly = document.body.dataset.subject;
  const student = document.body.hasAttribute("data-student");
  const key = "edexcel-study-hub-practice-v1" + (subjectOnly ? "-" + subjectOnly : "");
  const settings = { subject: subjectOnly || "both", mode: "all", format: "mixed", size: 6, lesson: "" };
  const blank = { settings, latest: {}, paperScores: {}, round: null, fullExams: {} };
  let state = blank;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved) state = { ...blank, ...saved, settings: { ...settings, ...saved.settings } };
  } catch {}
  const params = new URLSearchParams(location.search);
  const requested = params.get("subject");
  const reviewRequested = student && params.get("mode") === "review";
  if (subjectOnly) {
    state.settings.subject = subjectOnly;
  } else if (requested === "maths" || requested === "physics") {
    state.settings.subject = requested;
  }
  if (student) {
    if (state.settings.mode === "past") state.settings.mode = "all";
    if (state.settings.format === "everything") state.settings.format = "mixed";
    if (state.round?.ids.some(id => !questionById.has(id))) state.round = null;
    if (["all","lesson","mock","exam"].includes(params.get("mode"))) state.settings.mode = params.get("mode");
  }
  if (params.size) {
    save();
    try { history.replaceState(null, "", "finished.html"); } catch {}
  }
  let page = "setup", index = 0;
  const opened = new Set();
  let editing = null;
  let timer;

  function save() {
    if (state.round?.fullExam && state.round.finished) {
      const subjects = new Set(state.round.ids.map(id=>questionById.get(id)?.subject));
      const subject = subjects.size === 1 ? [...subjects][0] : "both";
      state.fullExams[subject] = state.round;
    }
    try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
  }
  const titleOf = { both: "Physics and Maths", physics: "Physics", maths: "Maths" };
  const names = { mcq: "Multiple choice", written: "Written response", past: "Official past-paper question" };
  const modeRows = [
    ["all", "All lessons", "Mix questions from the subjects you choose."],
    ["lesson", "One lesson", "Practise one topic and follow the worked steps."],
    ["mock", "Timed mock", "Try a short paper with marking and solutions after the timer."],
    student ? ["exam", "Full practice exam", "Sit an original 90-minute exam for each subject."] :
      ["past", "Past papers", "Sit an official paper or shuffle official question links."],
  ];
  const escape = value => String(value).replace(/[&<>"']/g, char => (
    { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]
  ));
  const text = value => String(value).split(/\$([^$]+)\$/g).map((part, i) =>
    i % 2 && window.katex ? katex.renderToString(part, { throwOnError:false }) : escape(part)).join("");
  const keyOf = item => item.subject + "/" + item.lesson;
  const portion = (value, max) => max ? Math.round(value * 100 / max) : 0;
  const matches = item => state.settings.subject === "both" || item.subject === state.settings.subject;
  const active = () => state.round;
  const current = () => questionById.get(active()?.ids[index]);
  const progressId = item => "lesson/" + item.id;
  const href = (url, label, external = false) => '<a href="' + escape(url) + '"' +
    (external ? ' target="_blank" rel="noopener"' : "") + '>' + escape(label) + '</a>';
  function resolvePaper(item, scheme = false) {
    const paper = paperById.get(item.paperId);
    return scheme ? paper.scheme : paper.paper + "#page=" + item.page;
  }
  function heading(kicker, title, summary) {
    return '<header class="page-head"><p class="eyebrow">' + escape(kicker) + '</p><h1>' +
      escape(title) + '</h1>' + (summary ? '<p class="lead">' + escape(summary) + '</p>' : '') + '</header>';
  }
  function options(rows, chosen) {
    return rows.map(([value, label]) => '<option value="' + escape(value) + '"' +
      (String(chosen) === String(value) ? ' selected' : '') + '>' + escape(label) + '</option>').join("");
  }
  function subjectFilter(chosen) {
    if (subjectOnly) return "";
    return '<label>Subject<select data-setting="subject">' +
      options([["both","Both subjects"],["physics","Physics"],["maths","Maths"]],chosen) + '</select></label>';
  }
  function setup() {
    const { subject, mode, format, size, lesson } = state.settings;
    const lessonChoices = lessons.filter(matches);
    const checked = Object.values(state.latest).filter(matches).length;
    const mistakeCount = missed().length;
    const mainPanel = '<section class="hero"><div><p class="eyebrow">Extra practice</p><h1>' +
      (mode === "exam" ? "Full practice exam" : "If you’re finished") + '</h1>' +
      '<p class="lead">' + (mode === "exam" ? "Check the subject and time limit, then start when you’re ready."
        : "Keep practising after the lessons. Check your work, review mistakes and see which topics to revisit.") + '</p></div>' +
      '<aside class="hero-aside"><h2>Your checked work</h2><p>' + checked + ' questions checked · ' + mistakeCount +
      ' to revisit</p><div class="phase-actions"><button type="button" data-action="stats">Topic progress</button>' +
      '<button type="button" data-action="mistakes"' + (mistakeCount ? '' : ' disabled') + '>Redo mistakes</button>' +
      (state.fullExams[subject] ? '<button type="button" data-action="saved-exam">Review submitted exam</button>' : '') +
      '</div></aside></section>';
    const modes = '<fieldset class="mode-grid"><legend>Choose a practice mode</legend>' + modeRows.map(([id, label, detail]) =>
      '<label class="mode-choice"><input type="radio" name="mode" value="' + id + '"' + (id === mode ? ' checked' : '') +
      '><span><strong>' + label + '</strong><small>' + detail + '</small></span></label>').join("") + '</fieldset>';
    const filter = '<div class="filters">' + subjectFilter(subject) +
      (mode === "lesson" ? '<label>Lesson<select data-setting="lesson">' +
        options(lessonChoices.map(item => [item.id,item.unit + " · " + item.title]), lesson || lessonChoices[0]?.id) + '</select></label>' : '') +
      (mode === "all" || mode === "lesson" ? '<label>Question type<select data-setting="format">' +
      options([["mixed","Multiple choice and written"],...(student ? [] : [["everything","Include official paper questions"]]),
        ["mcq","Multiple choice"],["written","Written questions"]],format) + '</select></label>' : '') +
      (mode === "all" ? '<label>Questions per round<select data-setting="size">' + options([[6,6],[10,10],[15,15]],size) +
        '</select></label>' : '') + '</div>';
    const action = mode === "past" ? '' : '<div class="phase-actions"><button class="primary" type="button" data-action="start">' +
      (mode === "exam" ? "Start full practice exam" : mode === "mock" ? "Start timed mock" : "Start practice") + '</button></div>';
    const mockNote = mode === "exam" ? '<p class="quiet">' +
      (subject === "physics" ? "WPH11 · 80 marks · 90 minutes" : subject === "maths" ? "WMA11 · 75 marks · 90 minutes" :
        "WPH11 and WMA11 · 155 marks · 180 minutes") +
      '. Write on paper or type your working. Solutions and self-marking open after submission or expiry.</p>' :
      mode === "mock" ? '<p class="quiet">Short mock covering ' +
      (subject === "physics" ? "WPH11. Allow 25 minutes." : subject === "maths" ? "WMA11. Allow 25 minutes." : "WPH11 and WMA11. Allow 50 minutes.") +
      ' Use paper or the answer box to show your working. Written answers use self-marking with a checklist.</p>' : '';
    const resume = active() && !completeRound() ? '<div class="panel quiz-menu"><h2>Continue your round</h2><p>Your ' +
      (active().kind === "mock" ? "timed mock" : "practice") + ' is saved in this browser.</p><div class="phase-actions">' +
      '<button type="button" data-action="resume">Resume round</button><button type="button" data-action="discard">Discard unfinished round</button></div></div>' : '';
    return mainPanel + resume + '<section class="panel">' + modes + filter + mockNote + action +
      '<p class="feedback" data-setup-message role="status"></p></section>' + (mode === "past" ? catalogue() : '');
  }
  function catalogue() {
    return '<section class="section"><div class="section-heading"><h2>Official past papers</h2>' +
      '<button type="button" class="primary" data-action="past-shuffle">Shuffle official questions</button></div>' +
      '<p class="quiet">Paper and mark-scheme PDFs open on Pearson. Record full-paper marks here, or practise a mixed set of linked questions to track results by topic.</p>' +
      '<div class="paper-grid section">' + papers.filter(matches).map(item => {
        const saved = state.paperScores[item.id];
        return '<article class="panel paper-card"><p class="eyebrow">' + escape(item.title) + '</p><h3>' +
          escape(item.sitting) + '</h3><p class="muted">' + item.minutes + ' minutes · ' + item.marks +
          ' marks</p><div class="resources">' + href(item.paper,"Question paper",true) + href(item.scheme,"Mark scheme",true) +
          '</div><form data-paper-score="' + escape(item.id) + '"><div class="controls"><label>My score out of ' + item.marks +
          '<input type="number" name="score" min="0" max="' + item.marks + '" step="1" required value="' +
          (saved?.earned ?? "") + '"></label><button type="submit">Save score</button></div><p class="feedback" role="status">' +
          (saved ? "Saved: " + saved.earned + "/" + item.marks + "." : "") + '</p></form></article>';
      }).join("") + '</div></section>';
  }
  function shuffle(items) {
    const picked = [...items];
    for (let i = picked.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [picked[i], picked[j]] = [picked[j], picked[i]];
    }
    return picked;
  }
  function diverse(pool, count) {
    const groups = new Map();
    for (const item of shuffle(pool)) {
      if (!groups.has(keyOf(item))) groups.set(keyOf(item),[]);
      groups.get(keyOf(item)).push(item);
    }
    const ordered = shuffle(groups.values());
    const selected = [];
    while (selected.length < count && ordered.some(row => row.length)) {
      for (const row of ordered) {
        if (row.length && selected.length < count) selected.push(row.shift());
      }
    }
    return selected;
  }
  function freshQuestions(pool, count) {
    const unseen = diverse(pool.filter(item => !Object.hasOwn(state.latest,item.id)),count);
    return [...unseen,...diverse(pool.filter(item => Object.hasOwn(state.latest,item.id)),count-unseen.length)];
  }
  function onlyMarks(item) { return Object.hasOwn(active().marked,item.id); }
  function hasResponse(item) {
    const answer = active().drafts[item.id];
    return answer !== undefined && String(answer).trim() !== "";
  }
  function completeRound() { return active()?.ids.every(id => Object.hasOwn(active().marked,id)); }
  function lockedRound() {
    return active() && !completeRound() && !(active().fullExam && active().finished);
  }
  function openSavedExam() {
    const report = state.fullExams[state.settings.subject];
    if (!report || (lockedRound() && active() !== report)) {
      if (page !== "setup") show("setup");
      main.querySelector("[data-setup-message]").textContent = report
        ? "Finish or discard your current round before opening this exam."
        : "There’s no submitted exam for this subject yet. Open Day 10 to take it.";
      return;
    }
    state.round = report;
    index = report.index || 0;
    save(); show("report");
  }
  function missed() {
    return Object.entries(state.latest).filter(([id, attempt]) =>
      questionById.has(id) && matches(attempt) && attempt.earned < attempt.max)
      .sort((a,b) => a[1].date-b[1].date).map(([id]) => questionById.get(id));
  }
  function exactMarks(pool, total) {
    const options = new Map([[0,[]]]);
    for (const item of shuffle(pool)) {
      for (const [sum, picked] of [...options]) {
        const next = sum + item.marks;
        if (next <= total && !options.has(next)) options.set(next,[...picked,item]);
      }
      if (options.has(total)) return options.get(total);
    }
    return [];
  }
  function roundItems(action) {
    const { mode, format, size, lesson, subject } = state.settings;
    const pool = questions.filter(matches);
    if (action === "mistakes") return diverse(missed(),10);
    if (action === "past-shuffle") {
      const past = pool.filter(q => q.format === "past");
      return subject === "both" ? shuffle(["physics","maths"].flatMap(name => freshQuestions(past.filter(q => q.subject === name),3))) : freshQuestions(past,6);
    }
    if (mode === "exam") {
      const phy = pool.filter(q => q.subject === "physics" && lessonById.get(q.lesson).unit === "WPH11");
      const groups = ["mechanics","materials"].map(topic => phy.filter(q => lessonById.get(q.lesson).topic === topic));
      const maths = pool.filter(q => q.subject === "maths" && q.format === "written");
      const core = ["ALG","GEO","TRIG","DIFF","INT"].flatMap(topic =>
        shuffle(maths.filter(q => lessonById.get(q.lesson).topic === topic))
          .sort((a,b)=>a.marks-b.marks).slice(0,1));
      return [
        ...shuffle(groups.flatMap(group => diverse(group.filter(q => q.format === "mcq"),5))),
        ...shuffle(groups.flatMap(group => exactMarks(group.filter(q => q.format === "written"),35))),
        ...shuffle(maths.length ? [...core,...exactMarks(maths.filter(q => !core.includes(q)),75-core.reduce((sum,q)=>sum+q.marks,0))] : []),
      ];
    }
    if (mode === "mock") {
      const phy = pool.filter(q => q.subject === "physics" && lessonById.get(q.lesson).unit === "WPH11");
      const maths = pool.filter(q => q.subject === "maths" && q.format === "written");
      const phyParts = ["mechanics","materials"].map(topic => phy.filter(q => lessonById.get(q.lesson).topic === topic));
      const mathsTopics = ["ALG","GEO","TRIG","DIFF","INT"];
      const earlyMaths = mathsTopics.flatMap(topic => diverse(maths.filter(q => lessonById.get(q.lesson).topic === topic),1));
      const extraMaths = diverse(maths.filter(q => !earlyMaths.includes(q)),1);
      const mcq = phyParts.flatMap(group => diverse(group.filter(q => q.format === "mcq"),2));
      const tested = new Set(mcq.map(q => q.lesson));
      const written = phyParts.flatMap((group,i) => diverse(group.filter(q => q.format === "written" && !tested.has(q.lesson)),3-i));
      return [...shuffle(mcq), ...shuffle(written), ...shuffle([...earlyMaths,...extraMaths])];
    }
    const usable = pool.filter(q => format === "everything" ||
      (q.format !== "past" && (format === "mixed" || format === q.format)));
    if (mode === "lesson") {
      const actualLesson = lessons.find(item => item.id === lesson && matches(item)) || lessons.find(matches);
      return shuffle(usable.filter(q => q.lesson === actualLesson?.id));
    }
    if (format === "mixed" || format === "everything") {
      const desired = Number(size);
      const subjects = subject === "both" ? ["physics","maths"] : [subject];
      return shuffle(subjects.flatMap((name, index) => {
        const n = Math.floor(desired / subjects.length) + Number(index < desired % subjects.length);
        const items = usable.filter(q => q.subject === name);
        const past = format === "everything" ? freshQuestions(items.filter(q => q.format === "past"),Math.max(1,Math.floor(n/3))) : [];
        return [...freshQuestions(items.filter(q => q.format === "mcq"),Math.ceil((n-past.length)/2)),
          ...freshQuestions(items.filter(q => q.format === "written"),Math.floor((n-past.length)/2)),...past];
      }));
    }
    if (subject === "both") {
      const n = Number(size);
      return shuffle([...freshQuestions(usable.filter(q => q.subject === "physics"),Math.ceil(n/2)),
        ...freshQuestions(usable.filter(q => q.subject === "maths"),Math.floor(n/2))]);
    }
    return freshQuestions(usable,Number(size));
  }
  function start(action) {
    if (lockedRound()) {
      if (page !== "setup") show("setup");
      const message = main.querySelector("[data-setup-message]");
      if (message) message.textContent = "Resume or discard your unfinished round before starting another.";
      return;
    }
    const selected = roundItems(action);
    if (!selected.length) {
      main.querySelector("[data-setup-message]").textContent = "There are no questions for this selection. Try another topic or question type.";
      return;
    }
    const fullExam = action === "start" && state.settings.mode === "exam";
    const kind = action === "start" && (fullExam || state.settings.mode === "mock") ? "mock" : action === "mistakes" ? "mistakes" : "practice";
    const minutes = (fullExam ? 90 : 25) * (state.settings.subject === "both" ? 2 : 1);
    state.round = { kind, fullExam, ids:selected.map(item => item.id), drafts:{}, marked:{}, orders:{}, rubricChoices:{}, index:0,
      deadline:kind === "mock" ? Date.now() + minutes * 60_000 : null,
      finished:false };
    for (const item of selected) {
      if (item.format === "mcq") active().orders[item.id] = shuffle([...item.choices.keys()]);
    }
    opened.clear();
    index = 0; editing = null; save(); show("round");
  }
  function grade(item, earned) {
    const wasMarked = onlyMarks(item);
    if (wasMarked && editing !== item.id) return;
    active().marked[item.id] = earned;
    const existing = state.latest[item.id];
    state.latest[item.id] = { subject:item.subject, lesson:item.lesson, earned, max:item.marks,
      date:Date.now(), times:(existing?.times || 0)+Number(!wasMarked), format:item.format };
    save();
  }
  function finishMock() {
    if (active()?.kind !== "mock" || active().finished) return;
    active().finished = true;
    for (const id of active().ids) {
      const item = questionById.get(id);
      if (item.format === "mcq") grade(item, Number(active().drafts[id]) === item.answer ? 1 : 0);
    }
    save(); show("report");
  }
  function controls() {
    const round = active();
    const number = '<nav aria-label="Questions" class="question-index">' + round.ids.map((id, i) => {
      const marked = Object.hasOwn(round.marked,id);
      const drafted = hasResponse(questionById.get(id));
      return '<button type="button" data-question-index="' + i + '" data-answered="' + (marked || drafted) +
        '" aria-current="' + (index===i) + '" aria-label="Question ' + (i+1) +
        (marked ? ', marked' : drafted ? ', response saved' : '') + '">' + (i+1) + '</button>';
    }).join("") + '</nav>';
    return '<div class="round-toolbar"><div class="resources"><button type="button" data-action="setup">Practice menu</button>' +
      (round.kind !== "mock" || round.finished ? '<button type="button" data-action="report">View round results</button>' : '') + '</div>' +
      (round.deadline && !round.finished ? '<span data-clock aria-label="Time remaining"></span>' : '') + '</div>' + number;
  }
  function roundView() {
    const round = active(), item = current();
    if (!round || !item) return setup();
    const isMock = round.kind === "mock", secure = isMock && !round.finished;
    const marked = onlyMarks(item);
    const lesson = lessonById.get(item.lesson);
    return heading(secure ? titleOf[item.subject] : "Practice", secure ? (round.fullExam ? "Full practice exam" : "Timed mock") : lesson.title, "Question " + (index+1) + " of " + round.ids.length) +
      controls() +
      '<section class="panel"><p class="eyebrow">' + titleOf[item.subject] + ' · ' + names[item.format] + ' · ' +
      item.marks + (item.marks===1 ? " mark" : " marks") + '</p>' +
      questionBody(item,secure,marked) + '</section>' +
      '<div class="phase-actions">' +
      (index>0 ? '<button type="button" data-question-index="' + (index-1) + '">Previous question</button>' : '') +
      (index<round.ids.length-1 ? '<button class="primary" type="button" data-question-index="' + (index+1) + '">Next question</button>' : '') +
      (secure ? '<button type="button" data-action="mock-finish">' + (round.fullExam ? "Finish exam" : "Finish mock") + '</button>' :
        '<button type="button" data-action="report">View results</button>') + '</div>' +
      '<p class="feedback" data-round-message role="status"></p>';
  }
  function questionBody(item, secure, marked) {
    const draft = active().drafts[item.id];
    const editingMarks = editing === item.id;
    const editButton = '<button type="button" data-action="edit-mark">Edit marks</button>';
    const cancelButton = editingMarks ? '<button type="button" data-action="cancel-mark">Cancel edit</button>' : '';
    if (item.format === "mcq") {
      const markup = '<form data-mcq><fieldset class="mode-grid" style="display:block"><legend class="question-copy">' +
        text(item.prompt) + '</legend>' + active().orders[item.id].map(i =>
          '<label class="question-option"><input type="radio" name="choice" value="' + i + '"' +
          (Number(draft) === i && draft !== undefined ? ' checked' : '') + (marked ? ' disabled' : ' required') +
          '><span>' + text(item.choices[i]) + '</span></label>').join("") + '</fieldset>' +
        (!secure && !marked ? '<button type="submit" class="primary">Check answer</button>' : '') + '</form>';
      if (!marked) return markup + (secure ? '<p class="quiet">Your selected answer saves as you go.</p>' : '');
      return markup + review(item,
        (active().marked[item.id] ? 'Correct.' : 'Incorrect. Correct answer:') + ' ' + text(item.choices[item.answer]));
    }
    if (item.format === "past") {
      const paper = paperById.get(item.paperId);
      return '<h2 class="question-copy">' + escape(paper.sitting + " · " + item.question) +
        '</h2><p>' + text(item.focus) + '</p><div class="resources">' +
        href(resolvePaper(item),"Open the official question",true) + href(resolvePaper(item,true),"Open Pearson’s mark scheme",true) + '</div>' +
        '<p class="quiet">Use the marks for this question in Pearson’s scheme, then enter what you earned.</p>' +
        (marked && !editingMarks ? '<p class="feedback">Recorded: ' + active().marked[item.id] + '/' + item.marks + '.</p>' + editButton
          : '<form data-past-mark><div class="controls"><label>Marks earned out of ' + item.marks +
          '<input type="number" name="score" min="0" max="' + item.marks + '" step="1" required value="' +
          (marked ? active().marked[item.id] : '') + '"></label><button type="submit">Save marks</button>' + cancelButton + '</div></form>');
    }
    const showMarking = !secure && (opened.has(item.id) || marked);
    const answer = '<label class="answer-label" for="draft">Your working (optional if you’re using paper)</label><textarea id="draft" maxlength="3000"' +
      (marked || active().finished ? " readonly" : "") + '>' + escape(draft || "") + '</textarea>';
    const notes = showMarking ? review(item, marked ? "Recorded: " + active().marked[item.id] + "/" + item.marks + "." : "Compare your own working with the steps.") : "";
    const checkedRubrics = active().rubricChoices?.[item.id] || [];
    const rubric = showMarking && (!marked || editingMarks) ? '<form data-written-mark><fieldset class="mode-grid" style="display:block"><legend>Tick each mark your working earns</legend>' +
      item.rubric.map((row,i) => '<label class="rubric-line"><input type="checkbox" name="rubric" value="' + i + '"' +
        (checkedRubrics.includes(String(i)) ? ' checked' : '') + '><span>' +
        text(row.text) + ' [' + row.marks + ']</span></label>').join("") + '</fieldset>' +
      '<div class="phase-actions"><button type="submit" class="primary">Save self-mark</button>' + cancelButton + '</div></form>' :
      marked ? '<div class="phase-actions">' + editButton + '</div>' : '';
    return '<div class="question-copy">' + text(item.prompt) + '</div>' + answer +
      (!secure && !showMarking ? '<div class="phase-actions"><button type="button" data-action="show-marking">Open worked solution and marks</button></div>' : '') +
      notes + rubric;
  }
  function review(item, title) {
    return '<details class="question-review"' + (item.format === "written" ? " open" : "") + '><summary>' +
      (item.format === "mcq" ? 'See the working' : 'Worked solution') + '</summary><p>' + title + '</p><ol>' +
      item.steps.map(step => '<li>' + text(step) + '</li>').join("") + '</ol></details>';
  }
  function resultRows() {
    const round = active();
    return round.ids.map((id, i) => {
      const item = questionById.get(id);
      const score = round.marked[id];
      return '<li><button type="button" data-question-index="' + i + '">Question ' + (i+1) + '</button> ' +
        escape(lessonById.get(item.lesson).title) + ' · ' + (score === undefined ? "Awaiting marks" : score + "/" + item.marks) + '</li>';
    }).join("");
  }
  function report() {
    const round = active();
    const goal = round.ids.reduce((sum,id) => sum + questionById.get(id).marks,0);
    const earned = Object.values(round.marked).reduce((sum,score) => sum+score,0);
    const markedMax = Object.keys(round.marked).reduce((sum,id) => sum + questionById.get(id).marks,0);
    const checked = Object.keys(round.marked).length;
    const unfinished = checked < round.ids.length;
    return heading("Your results", unfinished ? "Marks so far" : "Round complete", unfinished
      ? "Open each unchecked question to finish marking. Written work is self-marked." : "Open a question to review its solution, or use Topic progress to plan what to practise next.") +
      '<section class="panel"><h2>' + (checked ? earned + '/' + (unfinished ? markedMax : goal) +
      ' marks' + (unfinished ? " checked" : "") : "Awaiting marks") + '</h2><p>' + checked + ' of ' + round.ids.length +
      ' questions marked' + (unfinished ? ' · ' + goal + ' marks in the round' : ' · ' + portion(earned,goal) + '%') +
      '.</p><div class="phase-actions"><button type="button" data-action="stats">Topic progress</button><button type="button" data-action="setup">' +
      (unfinished ? "Practice menu" : "Choose another round") + '</button></div><ol class="session-report">' + resultRows() + '</ol></section>';
  }
  function stats() {
    const summary = new Map();
    for (const record of Object.values(state.latest).filter(matches)) {
      if (!lessonById.has(record.lesson)) continue;
      const key = keyOf(record);
      if (!summary.has(key)) summary.set(key,{lesson:record.lesson,score:0,max:0,seen:0});
      const row = summary.get(key);
      row.score += record.earned; row.max += record.max; row.seen++;
    }
    const rows = [...summary.values()].sort((a,b) => (a.score/a.max)-(b.score/b.max));
    const card = rows.length ? '<table class="stats-table"><thead><tr><th scope="col">Lesson</th><th scope="col">Latest marks</th><th scope="col">What to do</th></tr></thead><tbody>' +
      rows.map(row => {
        const lesson = lessonById.get(row.lesson), percent = portion(row.score,row.max);
        const label = row.seen < 3 ? "Try more questions" : percent >= 80 ? "Going well" : percent < 70 ? "Revisit this topic" : "Keep practising";
        return '<tr><td>' + href((subjectOnly ? "" : lesson.subject + "/") + "index.html#" + progressId(lesson),lesson.title) +
          '<br><small>' + row.seen + (row.seen === 1 ? ' question' : ' questions') + '</small></td><td>' + row.score + '/' + row.max + '</td><td class="' +
          (row.seen >= 3 && percent >= 80 ? "result-good" : row.seen >= 3 && percent < 70 ? "result-focus" : "") + '">' + label + '</td></tr>';
      }).join("") + '</tbody></table>' : '<p>Answer a few questions to see your topic results here.</p>';
    const full = papers.filter(matches).filter(item => state.paperScores[item.id]);
    return heading("Progress", "Topic progress", "These results use your latest mark on each question. Topics with fewer than three checked questions need more practice before you can judge them.") +
      '<section class="panel"><div class="section-heading"><h2>' + titleOf[state.settings.subject] + '</h2>' +
      subjectFilter(state.settings.subject) + '</div>' + card +
      '<div class="phase-actions"><button class="primary" type="button" data-action="mistakes"' +
      (missed().length ? '' : ' disabled') + '>Redo mistakes</button><button type="button" data-action="setup">Practice menu</button></div>' +
      (full.length ? '<h2 class="section">Saved full-paper scores</h2><ul>' + full.map(item =>
        '<li>' + escape(item.title + " · " + item.sitting) + ' · ' + state.paperScores[item.id].earned + '/' + item.marks + '</li>').join("") + '</ul>' : '') +
      '</section>';
  }
  function tick() {
    const round = active();
    if (!round?.deadline || round.finished) return;
    const left = Math.max(0, Math.ceil((round.deadline-Date.now())/1000));
    const clock = main.querySelector("[data-clock]");
    if (clock) clock.textContent = Math.floor(left/60) + ":" + String(left%60).padStart(2,"0") + " remaining";
    if (left === 0) finishMock();
  }
  function render() {
    main.innerHTML = page === "round" ? roundView() : page === "report" ? report() : page === "stats" ? stats() : setup();
    clearInterval(timer);
    if (active()?.deadline && !active().finished) {
      timer = setInterval(tick,250);
      tick();
    }
  }
  function show(view) { page=view; render(); main.focus({preventScroll:true}); window.scrollTo(0,0); }
  main.addEventListener("change", event => {
    const target = event.target;
    if (target.name === "mode") { state.settings.mode = target.value; save(); render(); main.querySelector('[name="mode"]:checked')?.focus(); return; }
    if (target.dataset.setting) {
      state.settings[target.dataset.setting] = target.value;
      if (target.dataset.setting === "subject") state.settings.lesson="";
      save(); render(); main.querySelector('[data-setting="' + target.dataset.setting + '"]')?.focus();
      return;
    }
    if (target.name === "choice" && active()) {
      active().drafts[current().id] = target.value; save();
      const marker=main.querySelector('[data-question-index="' + index + '"]');
      if (marker) {
        marker.dataset.answered=true;
        marker.setAttribute("aria-label", "Question " + (index+1) + ", response saved");
      }
    }
  });
  main.addEventListener("input", event => {
    if (event.target.id === "draft" && active()) {
      active().drafts[current().id] = event.target.value;
      save();
    }
  });
  main.addEventListener("submit", event => {
    const form=event.target, data=new FormData(form);
    event.preventDefault();
    if (form.dataset.paperScore) {
      const paper=paperById.get(form.dataset.paperScore), raw=data.get("score"), earned=Number(raw);
      if (raw === "" || !Number.isInteger(earned) || earned<0 || earned>paper.marks) return;
      state.paperScores[paper.id]={earned,date:Date.now()}; save();
      form.querySelector(".feedback").textContent="Saved: "+earned+"/"+paper.marks+".";
      return;
    }
    const item=current();
    if (!item || (onlyMarks(item) && editing !== item.id) || (active().kind === "mock" && !active().finished)) return;
    if (form.matches("[data-mcq]")) {
      if (!data.has("choice")) return;
      grade(item,Number(data.get("choice"))===item.answer ? 1 : 0);
    } else if (form.matches("[data-written-mark]")) {
      if (!opened.has(item.id) && editing !== item.id) return;
      const checked = data.getAll("rubric");
      (active().rubricChoices ||= {})[item.id] = checked;
      grade(item,checked.reduce((sum,index) => sum + (item.rubric[index]?.marks || 0),0));
    } else if (form.matches("[data-past-mark]")) {
      const raw=data.get("score"), earned=Number(raw);
      if (raw === "" || !Number.isInteger(earned) || earned<0 || earned>item.marks) return;
      grade(item,earned);
    } else return;
    editing = null; render();
    const feedback=main.querySelector(".question-review") || main.querySelector(".panel .feedback");
    if (feedback) {
      if (feedback.tagName==="DETAILS") feedback.open=true;
      feedback.setAttribute("tabindex","-1"); feedback.focus();
    }
  });
  main.addEventListener("click", event => {
    const button=event.target.closest("button");
    if (!button) return;
    if (button.hasAttribute("data-question-index")) {
      index=Number(button.dataset.questionIndex);
      active().index=index; editing=null; save(); show("round");
      const prompt = main.querySelector(".question-copy");
      if (prompt) {
        prompt.setAttribute("tabindex","-1");
        prompt.scrollIntoView({block:"center"});
        prompt.focus({preventScroll:true});
      }
      return;
    }
    const action=button.dataset.action;
    if (["start","mistakes","past-shuffle"].includes(action)) { start(action); return; }
    if (action==="setup" || action==="stats") { show(action); return; }
    if (action==="resume") { index=active().index||0; show("round"); return; }
    if (action==="discard") {
      if (window.confirm("Discard the unfinished round? Marks you have already checked stay in Topic progress.")) {
        state.round=null; save(); show("setup");
      }
      return;
    }
    if (action==="report") { show("report"); return; }
    if (action==="saved-exam") { openSavedExam(); return; }
    if (action==="edit-mark" || action==="cancel-mark") {
      editing=action==="edit-mark" ? current().id : null; render();
      main.querySelector(editing ? '[name="score"], [name="rubric"]' : '[data-action="edit-mark"]')?.focus();
      return;
    }
    if (action==="show-marking") {
      opened.add(current().id); render(); main.querySelector(".question-review summary")?.focus(); return;
    }
    if (action==="mock-finish") {
      const blank=active().ids.filter(id=>!hasResponse(questionById.get(id))).length;
      const warning=blank ? blank + " answers have no saved text or selection. Your written work may be on paper. Finish and open marking?" : "Finish and open marking?";
      if (window.confirm(warning)) finishMock();
    }
  });
  render();
  if (reviewRequested) openSavedExam();
})();

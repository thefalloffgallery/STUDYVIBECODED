(() => {
  "use strict";
  const root = document.querySelector("main");
  const subjectOnly = document.body.dataset.subject;
  const student = document.body.hasAttribute("data-student");
  const courseName = subjectOnly === "physics" ? "WPH11 Mechanics and Materials" : "WMA11 Pure Maths 1";
  const mathsLessons = new Map((window.pureMathsCourse?.lessons || []).map(lesson => [lesson.id,lesson]));
  const key = "edexcel-two-subjects-plan-v2" + (subjectOnly ? "-" + subjectOnly : "");
  const labels = { physics: "Physics", maths: "Maths", both: "Both subjects" };
  const sources = {
    physics: "https://qualifications.pearson.com/content/dam/pdf/International-Advanced-Level/Physics/2018/Exam-materials/",
    maths: "https://qualifications.pearson.com/content/dam/pdf/International-Advanced-Level/Mathematics/2018/Exam-materials/",
  };
  const courseLink = (subject, id = "") => `${subjectOnly ? "" : subject + "/"}index.html${id ? "#lesson/" + id : ""}`;
  const pathFor = url => subjectOnly && url.startsWith(subjectOnly + "/") ? url.slice(subjectOnly.length + 1) : url;
  const exam = {
    physics: ["October 2024 question paper", sources.physics + "wph11-01-que-20241011.pdf"],
    maths: ["October 2024 question paper", sources.maths + "wma11-01-que-20241010.pdf"],
  };
  const marks = {
    physics: ["October 2024 mark scheme", sources.physics + "wph11-01-rms-20250116.pdf"],
    maths: ["October 2024 mark scheme", sources.maths + "wma11-01-rms-20250116.pdf"],
  };
  const study = (subject, mode, label) => [label, `finished.html?subject=${subject}&mode=${mode}`];
  function plannedUrl(url, mode, day, ids) {
    return student && url.includes("#lesson/")
      ? url.replace("#lesson/", `?day=${day}&mode=${mode}&lessons=${ids.join(",")}#lesson/`)
      : url;
  }
  const block = (subject, title, minutes, work, lessons = [], resources = []) => (
    { subject, title, minutes, work, lessonIds:lessons.map(([, id]) => id),
      links: [...lessons.map(([title, id]) => [title, courseLink(subject, id)]), ...resources] }
  );
  const p = (...args) => block("physics", ...args);
  const m = (...args) => block("maths", ...args);
  const sessions = [
    [p("Motion, graphs and vectors", 65, "Review signed velocity, gradient and area. Read a tangent, then resolve and add forces on paper.",
      [["Velocity and acceleration","velocity-and-acceleration"],["Motion graphs","motion-graphs"],["Adding forces","adding-forces"],["Resolving vectors","resolving-vectors"],["Graphs and scale drawings","graphs-and-scale-drawings"]]),
     m("Indices, surds and brackets", 55, "Simplify powers, rationalise a denominator and expand or factorise polynomials. Finish with one question per lesson.",
      [["Indices","p1-1-1"],["Surds","p1-1-2"],["Polynomials","p1-1-10"]])],
    [p("Newton’s laws and moments", 55, "Draw a free-body diagram. Write a resultant force and identify the third-law partner. Balance moments with an angled force.",
      [["Newton’s laws","newton-s-laws-of-motion"],["Moments","moments"],["Force explanations","forces-acceleration-and-explanations"]]),
     m("Quadratics and roots", 65, "Sketch a parabola, use its discriminant, and solve by factorisation and completing the square.",
      [["Quadratic functions","p1-1-3"],["Discriminant","p1-1-4"],["Completing the square","p1-1-5"]])],
    [p("SUVAT, projectiles and free fall", 65, "Solve constant-acceleration motion. Find both impact components and the angle from the stated axis. Get g from a best-fit graph.",
      [["Kinematics equations","kinematics-equations"],["Projectiles","projectiles"],["Impact direction","angled-moments-and-impact-direction"],["Core Practical 1","measuring-free-fall-acceleration"]]),
     m("Simultaneous equations and inequalities", 60, "Solve an intersection by substitution. Use a sign chart and practise dotted, solid and shaded boundaries.",
      [["Simultaneous equations","p1-1-6"],["Interpreting inequalities","p1-1-7"],["Drawing inequalities","p1-1-8"],["Solving inequalities","p1-1-9"]])],
    [p("Energy, power and momentum", 70, "Work an efficiency problem and a collision. Check signs and explain momentum conservation using Newton’s laws.",
      [["Gravitational and kinetic energy","gravitational-potential-and-kinetic-energies"],["Work and power","work-and-power"],["Momentum","momentum"],["Momentum conservation","conservation-of-linear-momentum"]]),
     m("Functions and transformations", 55, "Sketch cubic and reciprocal graphs. Map points and asymptotes through translations and stretches.",
      [["Graphs of functions","p1-1-11"],["Transformations","p1-1-12"]])],
    [p("Density, upthrust and flow", 60, "Practise mm and cm³ conversions. Sketch a floating object and compare displaced volumes in two liquids.",
      [["Density and upthrust","fluids-density-and-upthrust"],["Fluid movement","fluid-movement"],["Hydrometers","hydrometers-and-sphere-geometry"]]),
     m("Coordinate geometry", 50, "Find a line from two points and a perpendicular bisector. Check whether a horizontal or vertical special case applies.",
      [["Equation of a line","p1-2-1"],["Parallel and perpendicular lines","p1-2-2"]])],
    [p("Viscosity and terminal speed", 60, "Use a three-force balance to test a Stokes prediction. Explain timing marks, repeats and temperature control for CP2.",
      [["Viscosity","viscosity"],["Terminal velocity","terminal-velocity"],["Core Practical 2","falling-ball-viscosity"],["Testing Stokes’ law","testing-a-stokes-law-prediction"]]),
     m("Triangle rules and trig graphs", 65, "Use the sine and cosine rules, test both angles in the ambiguous sine case, and sketch the trig graphs.",
      [["Triangle rules","p1-3-1"],["Trig graphs","p1-3-3"]])],
    [p("Hooke’s law and elastic energy", 50, "Read stiffness from a force–extension graph. Use area for work and identify where a falling cord begins to stretch.",
      [["Hooke’s law","hooke-s-law"],["Elastic and gravitational energy","combining-elastic-and-gravitational-energy"]]),
     m("Radians and the derivative", 60, "Work a sector-to-triangle example in radians. Interpret the derivative as a tangent gradient.",
      [["Radians and sectors","p1-3-2"],["What the derivative means","p1-4-1"]])],
    [p("Stress, strain and Young modulus", 65, "Calculate from raw wire dimensions. Label a ductile curve, compare elastic energy density and outline CP3.",
      [["Stress and strain","stress-strain-and-the-young-modulus"],["Stress–strain graphs","stress-strain-graphs"],["Energy density","solid-graphs-and-energy-density"],["Core Practical 3","measuring-the-young-modulus"]]),
     m("Differentiation, tangents and normals", 60, "Rewrite powers before differentiating. Form a tangent and normal, then find the other point with the same gradient.",
      [["Power rule","p1-4-2"],["Tangents and normals","p1-4-3"]])],
    [p("Mixed WPH11 practice", 55, student
      ? "Take a 25-minute mixed mock. Spend the remaining 30 minutes marking it and reworking missed questions."
      : "Attempt one original Mechanics or Materials practice paper for 35 minutes. Spend 20 minutes reworking the questions you flagged.",
      [], student ? [study("physics","mock","Start mixed Physics mock")] :
      [["Mechanics practice papers","physics/notes/chapter-1.pdf#page=18"],["Materials practice papers","physics/notes/chapter-2.pdf#page=16"]]),
     m("Integration and finding a curve", 65, "Integrate powers, use a point to find C, and check by differentiating. Work the example that extracts the point from a normal line.",
      [["Integration basics","p1-5-1"],["Integrating powers and finding curves","p1-5-2"]])],
    [p(student ? "Timed WPH11 practice exam" : "Timed WPH11 past paper", 90, "Work through the exam and show the calculation you used. Flag questions to revisit after marking.",
      [], student ? [study("physics","exam","Start the Physics practice exam")] : [exam.physics]),
     m(student ? "Timed WMA11 practice exam" : "Timed WMA11 past paper", 90, "Show your working on paper or type it into the answer box. Open the marking when you finish.",
      [], student ? [study("maths","exam","Start the Maths practice exam")] : [exam.maths])],
    [p("Review your Physics answers", 30, "Use the worked solutions to check your exam. Redo two weak questions, then explain each error in one sentence.",
      [], [student ? study("physics","review","Review your Physics exam") : marks.physics, ["Guided Physics checks","physics/index.html#practice/WPH11"]]),
     m("Review your Maths answers", 30, "Separate arithmetic slips from missing methods. Redo each missed method without the solution, then try it with changed numbers.",
      [], [student ? study("maths","review","Review your Maths exam") : marks.maths, ["My mistake review","maths/index.html#review"],["Problem coach","maths/index.html#coach"]])],
  ];
  const days = [[0,1], [2,3], [4,5], [6,7], [8], [9,10]].map(indices => indices.flatMap(index => sessions[index]));
  const dayCount = days.length;
  let state = { mode: "both", day: 1, done: {}, times: {} };
  try { state = { ...state, ...(JSON.parse(localStorage.getItem(key) || "{}")) }; } catch {}
  function save() { try { localStorage.setItem(key, JSON.stringify(state)); } catch {} }
  const needed = mode => mode === "both" ? ["physics", "maths"] : [mode];
  const isDone = (day, mode) => needed(mode).every(subject => state.done[`${day}/${subject}`]);
  const duration = minutes => minutes < 60 ? `${minutes} min` : `${Math.floor(minutes/60)} h${minutes%60 ? " " + minutes%60 + " min" : ""}`;
  const href = (url, text, css = "") => `<a href="${pathFor(url)}" class="${css}">${text}</a>`;
  function home() {
    return `<section class="hero home-hero"><div><p class="eyebrow">Edexcel IAL · WPH11 and WMA11/01</p><h1>${student ? "Student study room" : "What are you studying today?"}</h1>
      <p class="lead">${student ? "A 6-day plan for Mechanics and Materials and Pure Maths 1." :
        "Choose a subject to see today’s lessons and practice. Choose both for separate study blocks and a break."}</p>
      <div class="choices">${Object.entries(labels).map(([mode,label]) => `<a class="button choice ${mode === "both" ? "primary" : ""}" href="#plan/${mode}">${label}<span>${mode === "both" ? "Split today’s time" : "Plan today’s session"}</span></a>`).join("")}</div></div>
      <aside class="hero-aside"><h2>${student ? "Your study plan" : "6-day exam plan"}</h2>
      ${student ? "<p>Day " + state.day + " · " + labels[state.mode] + "</p>" : "<p>Prepare for WPH11 Mechanics and Materials and WMA11 Pure Maths 1. Use the full Physics library for the other five units.</p>"}
      ${href("#plan/" + state.mode + "/" + state.day,"Continue your plan","button primary")}
      ${student ? href("#coverage","Paper 1 syllabus","coverage-shortcut") : ""}</aside></section>
      <section class="section"><h2>Browse the courses</h2><div class="subject-grid">
      <a class="unit-card" href="physics/index.html"><span class="code">WPH11–WPH16</span><h3>Physics Study Room</h3><span class="muted">${student ? "72 lessons, guided questions, practical skills and interactive simulations." : "72 lessons, guided questions, practical skills and printable notes."}</span></a>
      <a class="unit-card" href="maths/index.html"><span class="code">WMA11/01</span><h3>Pure Maths 1 Study Room</h3><span class="muted">22 lessons, 8 mixed-method examples, a graph explorer and a problem coach.</span></a>
      </div></section>
      ${student ? '<details class="panel section"><summary>How to study each day</summary><ol><li>Read the lesson and follow the worked example.</li><li>Try a practice question on your own.</li><li>Mark the lesson exam and retry any mistakes.</li></ol></details>' :
        '<section class="section"><h2>Check Paper 1 coverage</h2><div class="resources">'+href("#coverage","Open the Physics and Maths syllabus checklists","button")+'</div></section>'}`;
  }
  function coverage() {
    const panels = [
      ["physics", "WPH11/01 · Mechanics and Materials", "https://qualifications.pearson.com/content/dam/pdf/International%20Advanced%20Level/Physics/2018/Specification%20and%20Sample%20Assessment/9781446957783_IAL_Physics_Iss3.pdf#page=20"],
      ["maths", "WMA11/01 · Pure Maths 1", "https://qualifications.pearson.com/content/dam/pdf/International%20Advanced%20Level/Mathematics/2018/Specification-and-Sample-Assessment/international-a-level-maths-spec.pdf#page=20"]
    ];
    const selected = (location.hash.split("/")[1] || "");
    const visible = panels.filter(([subject]) => subjectOnly ? subject === subjectOnly : !student || subject === (selected === "maths" ? "maths" : "physics"));
    return `<header class="page-head"><p class="eyebrow">Pearson Edexcel IAL</p><h1>Paper 1 syllabus ${subjectOnly ? "checklist" : "checklists"}</h1><p class="lead">Open a syllabus point to study the matching lesson. ${student ? "Use the practice exams for longer answers." : "Use the past papers to practise drawing and longer answers."}</p></header>
      ${student ? '<nav class="mode-tabs coverage-tabs" aria-label="Syllabus subject">'+panels.map(([subject])=>'<a class="button '+(visible[0][0]===subject?"primary":"")+'" href="#coverage/'+subject+'">'+labels[subject]+'</a>').join("")+'</nav>' : ""}
      <div class="${subjectOnly || student ? "" : "subject-grid"}">${visible.map(([subject,title,source]) => `<section class="panel" data-coverage="${subject}"><h2>${title}</h2>${student ? "" : "<p>"+href(source,"Pearson specification")+"</p>"}<ol class="coverage-list">${window.paperCoverage[subject].map(([code,label,...ids]) => `<li><span class="coverage-code">${code}</span><span>${href(courseLink(subject,ids[0]),label)}${ids[1] ? " · " + href(courseLink(subject,ids[1]),"More practice") : ""}</span></li>`).join("")}</ol></section>`).join("")}</div>
      ${visible.some(([subject])=>subject==="physics") ? `<section class="panel section"><h2>Physics exam skills</h2><p>Review ${href(courseLink("physics","measurement-resolution-and-data-quality"),"measurements and units")}, ${href(courseLink("physics","practical-uncertainties"),"uncertainty and repeats")} and ${href(courseLink("physics","processing-results-and-linearising"),"graphs and data analysis")} alongside the three Unit 1 core practicals.</p></section>` : ""}`;
  }
  function videos(requested) {
    const subject = requested === "maths" ? "maths" : "physics";
    const chapters = window.videoLibrary[subject];
    const progress = window.studyProgress.read(subject);
    const lastLesson = progress.chapter === undefined ? window.studyProgress.lastLesson(subject) : "";
    const recentChapter = chapters.find(chapter => chapter.sections.some(section =>
      section.videos.some(video => video.file === progress.recent)));
    const recentVideo = recentChapter?.sections.flatMap(section => section.videos).find(video => video.file === progress.recent);
    const playerLink = video => subject + "/index.html#watch/" + video.id;
    return `<header class="page-head"><h1>Videos</h1>
      <p class="lead">Choose a lesson video. Its quiz opens when the video ends.</p></header>
      <nav class="mode-tabs coverage-tabs" aria-label="Video subject">
        ${["physics","maths"].map(key => `<a class="button ${key === subject ? "primary" : ""}" href="#videos/${key}" ${key === subject ? 'aria-current="page"' : ""}>${labels[key]}</a>`).join("")}
      </nav>
      <div class="stack video-library" data-video-library="${subject}">
        <h2>${subject === "physics" ? "WPH11 Mechanics and Materials" : "WMA11 Pure Mathematics 1"}</h2>
        ${recentVideo ? `<div class="panel video-resume"><p>Last opened video · Chapter ${recentChapter.number} · ${recentChapter.title}</p>
          <a href="${playerLink(recentVideo)}">${recentVideo.title}</a></div>` : ""}
        ${chapters.map(chapter => {
          const all = chapter.sections.flatMap(section => section.videos);
          const watched = all.filter(video => progress.watched?.[video.file]).length;
          const current = chapter.id === progress.chapter || chapter.sections.some(section => section.ids.includes(lastLesson));
          return `<section class="panel video-chapter" ${current ? 'data-current-chapter' : ""}>
            <div class="video-chapter-heading">
              <h3>Chapter ${chapter.number} · ${chapter.title}</h3>
              <span class="muted">${watched} / ${all.length} watched${current ? " · Current chapter" : ""}</span>
            </div>
            ${chapter.sections.map(section => `<div class="video-unit">${subject === "physics" ? "<h4>" + section.title + "</h4>" : ""}
              <ul>${section.videos.map(video => `<li><a class="lesson-link" href="${playerLink(video)}">
                <span>${video.title}</span><small>${progress.watched?.[video.file] ? "Watched · " : ""}${video.duration}</small>
              </a></li>`).join("")}</ul></div>`).join("")}
          </section>`;
        }).join("")}
      </div>`;
  }
  function timeLabel(start, elapsed, minutes) {
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(start || "")) return `${duration(minutes)} · starts ${elapsed ? duration(elapsed) + " in" : "when you begin"}`;
    const [hours, mins] = start.split(":").map(Number);
    const format = value => {
      const time = (hours*60 + mins + value) % 1440;
      return `${String(Math.floor(time/60)).padStart(2,"0")}:${String(time%60).padStart(2,"0")}`;
    };
    return `${format(elapsed)}–${format(elapsed + minutes)} · ${duration(minutes)}`;
  }
  function plan(mode, day) {
    const visible = needed(mode).map(subject => {
      const blocks = days[day-1].filter(item => item.subject === subject);
      return {
        subject, blocks,
        minutes: blocks.reduce((total,item) => total + item.minutes,0),
        lessonIds: [...new Set(blocks.flatMap(item => item.lessonIds))],
      };
    });
    const rest = mode === "both" ? (day === dayCount ? 20 : 15) : 0;
    const total = visible.reduce((sum,item) => sum+item.minutes,rest);
    const startTime = state.times[day] || "";
    const completed = days.filter((_,index) => isDone(index+1,mode)).length;
    let elapsed = 0;
    const cards = visible.map(item => {
      const startsAfter = elapsed;
      const timing = timeLabel(startTime,startsAfter,item.minutes);
      elapsed += item.minutes + rest;
      const equations = item.subject === "maths" ? item.lessonIds.map(id => mathsLessons.get(id)).filter(Boolean) : [];
      return `<article class="panel study-block"><p class="eyebrow">${labels[item.subject]} · <span data-plan-timing data-elapsed="${startsAfter}" data-minutes="${item.minutes}">${timing}</span></p>
        ${item.blocks.map(block => `<section class="study-session"><h3>${block.title}</h3><p>${block.work}</p>
          <ul>${block.links.map(([title,url],index) => `<li>${href(plannedUrl(url,mode,day,item.lessonIds),
          student ? mathsLessons.get(block.lessonIds[index])?.title || title : title,"study-link")}</li>`).join("")}</ul></section>`).join("")}
        ${equations.length ? `<section class="plan-equations" data-plan-equations><h4>Equation practice for today</h4>
        ${window.studyEquations.groups(equations,!student)}</section>` : ""}
        <label><input type="checkbox" data-subject="${item.subject}" ${state.done[`${day}/${item.subject}`] ? "checked" : ""}>Mark ${labels[item.subject]} done for day ${day}</label></article>`;
    }).join("");
    const first = visible.find(item => item.lessonIds.length);
    const firstLesson = first?.lessonIds[0];
    return `<div class="planner-head"><header class="page-head"><h1>${dayCount}-day study plan</h1>
       <p class="lead scope">${subjectOnly ? courseName + "." : "WPH11 Mechanics and Materials and WMA11 Pure Maths 1. You can change your subject choice any day."}</p></header>
       ${subjectOnly ? "" : `<nav class="mode-tabs" aria-label="Subject plan">${Object.entries(labels).map(([key,label]) => `<a href="#plan/${key}/${day}" class="button ${key===mode ? "primary" : ""}" ${key===mode ? 'aria-current="page"' : ""}>${label}</a>`).join("")}</nav>`}</div>
       ${student && firstLesson ? '<div class="plan-start">'+href(plannedUrl(courseLink(first.subject,firstLesson),mode,day,first.lessonIds),"Start today’s first lesson","button primary")+'</div>' : ""}
       <p class="muted" data-plan-progress>${completed} of ${dayCount} days complete for ${labels[mode]}</p>
       <nav aria-label="Choose a study day"><ol class="day-picker">${days.map((_,index) => {
         const number=index+1;
         return `<li><a class="button ${day===number ? "primary" : ""} ${isDone(number,mode) ? "finished" : ""}" href="#plan/${mode}/${number}" data-plan-day="${number}" aria-label="Day ${number}${isDone(number,mode) ? ", complete" : ""}" ${day===number ? 'aria-current="step"' : ""}>${number}</a></li>`;
       }).join("")}</ol></nav>
       <section class="panel"><div class="plan-overview"><div><p class="eyebrow">Day ${day}</p><h2>${duration(total)} total</h2><p class="muted" ${rest ? `data-plan-break data-elapsed="${visible[0].minutes}" data-minutes="${rest}"` : ""}>${rest ? (startTime ? `Break between subjects · ${timeLabel(startTime, visible[0].minutes, rest)}` : `Includes a ${rest}-minute break between subjects.`) : "One study block today."}</p></div>
       <label class="time-field">Start time (optional) <input type="time" data-start value="${startTime}"></label></div></section>
       ${student && day<dayCount ? '<p class="muted">For each lesson, read the example, try a question and mark the lesson exam before ticking the day complete.</p>' : ""}
       <div class="blocks">${cards}</div>
       <div class="actions">${day>1 ? href(`#plan/${mode}/${day-1}`,"Previous day","button") : ""}${day<dayCount ? href(`#plan/${mode}/${day+1}`,"Next day","button primary") : href(subjectOnly ? "index.html" : "#home",subjectOnly ? "Back to course" : "Back to study hub","button")}</div>`;
  }
  function render() {
    const [route, requested, selection] = (location.hash.slice(1) || "home").split("/");
    if (student) {
      document.querySelectorAll('header .top-inner nav a').forEach(anchor=>{
        if (anchor.getAttribute("href") === "#" + route) anchor.setAttribute("aria-current","page");
        else anchor.removeAttribute("aria-current");
      });
    }
    if (route === "plan" || (subjectOnly && route !== "coverage")) {
      const mode = subjectOnly || (Object.hasOwn(labels,requested) ? requested : (Object.hasOwn(labels,state.mode) ? state.mode : "both"));
      const day = /^[1-6]$/.test(selection || "") ? Number(selection) : state.day;
      state.mode = mode;
      state.day = Number.isInteger(day) && day >= 1 && day <= dayCount ? day : 1;
      save();
      root.innerHTML = plan(mode,state.day);
    } else if (route === "coverage") root.innerHTML = coverage();
    else if (route === "videos" && window.videoLibrary) root.innerHTML = videos(requested);
    else root.innerHTML = home();
  }
  root.addEventListener("change", event => {
    if (event.target.matches("[data-subject]")) {
      state.done[`${state.day}/${event.target.dataset.subject}`] = event.target.checked;
      save();
      const dayLink = root.querySelector(`[data-plan-day="${state.day}"]`);
      dayLink.classList.toggle("finished",isDone(state.day,state.mode));
      dayLink.setAttribute("aria-label",`Day ${state.day}${isDone(state.day,state.mode) ? ", complete" : ""}`);
      root.querySelector("[data-plan-progress]").textContent=`${days.filter((_,index)=>isDone(index+1,state.mode)).length} of ${dayCount} days complete for ${labels[state.mode]}`;
    }
    if (event.target.matches("[data-start]")) {
      const input = event.target;
      const value = input.value;
      state.times[state.day] = value;
      save();
      root.querySelectorAll("[data-plan-timing]").forEach(el=>{
        el.textContent=timeLabel(value,Number(el.dataset.elapsed),Number(el.dataset.minutes));
      });
      const breakLabel=root.querySelector("[data-plan-break]");
      if(breakLabel) breakLabel.textContent=value
        ? "Break between subjects · "+timeLabel(value,Number(breakLabel.dataset.elapsed),Number(breakLabel.dataset.minutes))
        : "Includes a "+breakLabel.dataset.minutes+"-minute break between subjects.";
    }
  });
  document.querySelector(".skip").addEventListener("click", event => { event.preventDefault(); root.focus(); });
  window.addEventListener("hashchange", () => { render(); window.scrollTo(0,0); root.focus({preventScroll:true}); });
  render();
})();

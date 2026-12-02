(() => {
  "use strict";
  const data = window.lessonExamData || {};
  const isMaths = Boolean(window.pureMathsCourse);
  const size = 3;
  const storageKey = "edexcel-lesson-exams-v1-" + (window.physicsCourse ? "physics" : "maths");
  let best = {};
  try { best = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
  let renderText;

  function shuffled(length) {
    const order = Array.from({ length }, (_, index) => index);
    for (let index = length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [order[index], order[other]] = [order[other], order[index]];
    }
    return order;
  }

  const questionsFor = (lessonId, set = 0) => data[lessonId].slice(set * size, (set + 1) * size);
  const spoken = text => window.studyEquations.spoken(text);

  function questionHtml(paper) {
    return paper.map((question, index) => {
      const controls = shuffled(question.choices.length).map(choice => {
        const text = renderText(question.choices[choice]);
        const label = isMaths ? ' aria-label="' + spoken(text) + '"' : "";
        return '<label><input type="radio" name="question-' + index + '" value="' + choice + '"' + label +
          ' required><span>' + text + '</span></label>';
      }).join("");
      const prompt = renderText(question.prompt);
      const description = isMaths ? ' aria-label="Question ' + (index+1) + '. ' + spoken(prompt) + '"' : "";
      return '<fieldset class="answer-options exam-question" data-question="' + index + '"' + description + '>' +
        '<legend><span class="eyebrow">Question ' + (index + 1) + '</span><span>' + prompt +
        '</span></legend>' + controls +
        (isMaths ? '<details data-exam-preview><summary>Show all steps</summary>' +
        '<p class="muted">Opening the solution makes this a guided attempt. You can still submit it for feedback.</p>' +
        '<ol class="exam-steps">' + question.steps.map(step => '<li>' + renderText(step) + '</li>').join("") +
        '</ol></details>' : '') + '<div data-question-result hidden></div></fieldset>';
    }).join("");
  }

  function render(lesson, paragraph) {
    if (!data[lesson.id]) return "";
    const paper = questionsFor(lesson.id);
    const sets = Math.ceil(data[lesson.id].length / size);
    renderText = paragraph;
    const score = Number.isInteger(best[lesson.id]) ? "Best score: " + best[lesson.id] + "/" + paper.length + "." : "";
    return '<section class="panel lesson-exam" aria-label="Lesson exam"><h2 tabindex="-1">Lesson exam</h2>' +
      '<p>' + paper.length + (isMaths
        ? ' multiple-choice questions. Try them on your own, or use Show all steps under any question for guided practice.'
        : ' multiple-choice questions. Submit your answers to get your score and open the tutor’s worked steps.') + '</p>' +
      '<p class="muted" data-prior-best>' + score + '</p><form data-lesson-exam="' + lesson.id + '" data-set="0">' +
      (sets > 1 ? '<div class="actions"><button type="button" data-exam-refresh>New questions</button>' +
      '<p class="muted" data-exam-set role="status">Set 1 of ' + sets + '</p></div>' : '') +
      '<div data-exam-questions>' + questionHtml(paper) + '</div>' +
      '<p class="feedback" data-exam-score role="status" aria-live="polite" tabindex="-1"></p>' +
      '<div class="actions"><button class="primary" type="submit">Mark lesson exam</button>' +
      '<button type="button" data-exam-review hidden>Review first mistake</button>' +
      '<button type="button" data-exam-retry hidden>Try the exam again</button></div></form></section>';
  }

  document.addEventListener("toggle", event => {
    const preview = event.target;
    if (preview.matches("[data-exam-preview]") && preview.open) preview.closest("form").dataset.guided = "true";
  }, true);

  document.addEventListener("submit", event => {
    const form = event.target;
    if (!form.matches("[data-lesson-exam]")) return;
    event.preventDefault();
    if (form.dataset.marked === "true") return;
    const lessonId = form.dataset.lessonExam;
    const paper = questionsFor(lessonId, Number(form.dataset.set));
    const answers = new FormData(form);
    if (paper.some((_, index) => !answers.has("question-" + index))) return;
    const guided = form.dataset.guided === "true" || Boolean(form.querySelector("[data-exam-preview][open]"));
    const score = paper.reduce((sum, question, index) => {
      const correct = Number(answers.get("question-" + index)) === question.answer;
      const box = form.querySelector('[data-question="' + index + '"]');
      box.querySelectorAll("input").forEach(input => { input.disabled = true; });
      box.querySelector("[data-exam-preview]")?.remove();
      const result = box.querySelector("[data-question-result]");
      result.hidden = false;
      result.innerHTML = '<p class="feedback" data-state="' + (correct ? "correct" : "incorrect") + '">' +
        (correct ? "Correct." : "Incorrect.") + " Correct choice: " + renderText(question.choices[question.answer]) + '</p>' +
        '<ol class="exam-steps" aria-live="polite">' + question.steps.map(step => '<li hidden>' + renderText(step) + '</li>').join("") +
        '</ol><div class="actions"><button type="button" data-step-next>Reveal first step</button>' +
        '<button type="button" data-step-all>Show all steps</button></div>' +
        '<p class="muted" data-step-complete tabindex="-1" hidden>All steps revealed.</p>';
      return sum + Number(correct);
    }, 0);
    if (!guided && (!Number.isInteger(best[lessonId]) || score > best[lessonId])) {
      best[lessonId] = score;
      try { localStorage.setItem(storageKey, JSON.stringify(best)); } catch {}
    }
    form.dataset.marked = "true";
    form.querySelector('button[type="submit"]').hidden = true;
    form.querySelector("[data-exam-retry]").hidden = false;
    const review = form.querySelector("[data-exam-review]");
    review.hidden = false;
    review.textContent = score < paper.length ? "Review first mistake" : "Review the working";
    if (Number.isInteger(best[lessonId])) {
      form.closest(".lesson-exam").querySelector("[data-prior-best]").textContent =
        "Best score: " + best[lessonId] + "/" + paper.length + ".";
    }
    const status = form.querySelector("[data-exam-score]");
    status.textContent = guided ? "Guided attempt: " + score + "/" + paper.length + ". Best score uses independent attempts."
      : "You scored " + score + "/" + paper.length + ". " +
        (isMaths && score === paper.length ? "Try a new set to check you can do it again." : "Open the tutor’s working under any question.");
    status.scrollIntoView({block:"center"});
    status.focus({preventScroll: true});
  });

  document.addEventListener("click", event => {
    if (event.target.closest("[data-exam-jump]")) {
      const title = document.querySelector(".lesson-exam h2");
      title?.focus();
      return;
    }
    const button = event.target.closest("[data-step-next],[data-step-all],[data-exam-retry],[data-exam-review],[data-exam-refresh]");
    if (!button) return;
    if (button.matches("[data-exam-retry],[data-exam-refresh]")) {
      const form = button.closest("form");
      const lessonId = form.dataset.lessonExam;
      if (button.matches("[data-exam-refresh]")) {
        const sets = Math.ceil(data[lessonId].length / size);
        const next = (Number(form.dataset.set) + 1) % sets;
        form.dataset.set = next;
        form.querySelector("[data-exam-set]").textContent =
          "Set " + (next + 1) + " of " + sets + (next === 0 ? " · Starting again" : "");
      }
      form.querySelector("[data-exam-questions]").innerHTML = questionHtml(questionsFor(lessonId,Number(form.dataset.set)));
      form.querySelector('button[type="submit"]').hidden = false;
      form.querySelector("[data-exam-score]").textContent = "";
      form.querySelector("[data-exam-review]").hidden = true;
      form.querySelector("[data-exam-retry]").hidden = true;
      form.dataset.marked = "false";
      delete form.dataset.guided;
      form.querySelector("input").focus();
      return;
    }
    if (button.matches("[data-exam-review]")) {
      const form = button.closest("form");
      const result = form.querySelector('[data-state="incorrect"]')?.closest("[data-question-result]") ||
        form.querySelector("[data-question-result]");
      result?.querySelector("[data-step-next]:enabled,[data-step-all]:enabled")?.focus();
      if (result && !result.contains(document.activeElement)) {
        result.setAttribute("tabindex","-1");
        result.focus();
      }
      return;
    }
    const result = button.closest("[data-question-result]");
    const remaining = [...result.querySelectorAll(".exam-steps li[hidden]")];
    if (button.matches("[data-step-all]")) remaining.forEach(item => { item.hidden = false; });
    else if (remaining[0]) remaining[0].hidden = false;
    const next = result.querySelector("[data-step-next]");
    const finished = !result.querySelector(".exam-steps li[hidden]");
    next.textContent = "Reveal next step";
    if (finished) {
      next.hidden = result.querySelector("[data-step-all]").hidden = true;
      const complete = result.querySelector("[data-step-complete]");
      complete.hidden = false;
      if (remaining[0]) {
        remaining[0].setAttribute("tabindex","-1");
        remaining[0].focus();
      } else complete.focus({preventScroll:true});
    }
  });

  window.lessonExams = { render };
})();

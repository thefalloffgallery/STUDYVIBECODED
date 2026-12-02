(() => {
  "use strict";
  const data = window.lessonExamData || {};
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

  function questionHtml(lessonId) {
    return data[lessonId].map((question, index) => {
      const controls = shuffled(question.choices.length).map(choice => (
        '<label><input type="radio" name="question-' + index + '" value="' + choice + '" required><span>' +
        renderText(question.choices[choice]) + '</span></label>'
      )).join("");
      return '<fieldset class="answer-options exam-question" data-question="' + index + '">' +
        '<legend><span class="eyebrow">Question ' + (index + 1) + '</span><span>' + renderText(question.prompt) +
        '</span></legend>' + controls + '<div data-question-result hidden></div></fieldset>';
    }).join("");
  }

  function render(lesson, paragraph) {
    const paper = data[lesson.id];
    if (!paper) return "";
    renderText = paragraph;
    const score = Number.isInteger(best[lesson.id]) ? "Best score: " + best[lesson.id] + "/" + paper.length + "." : "";
    return '<section class="panel lesson-exam" aria-label="Lesson exam"><h2 tabindex="-1">Lesson exam</h2>' +
      '<p>' + paper.length + ' multiple-choice questions. Submit your answers to get your score and open the tutor’s worked steps.</p>' +
      '<p class="muted" data-prior-best>' + score + '</p><form data-lesson-exam="' + lesson.id + '">' +
      '<div data-exam-questions>' + questionHtml(lesson.id) + '</div>' +
      '<div class="actions"><button class="primary" type="submit">Mark lesson exam</button>' +
      '<button type="button" data-exam-review hidden>Review first mistake</button>' +
      '<button type="button" data-exam-retry hidden>Try the exam again</button></div>' +
      '<p class="feedback" data-exam-score role="status" aria-live="polite" tabindex="-1"></p></form></section>';
  }

  document.addEventListener("submit", event => {
    const form = event.target;
    if (!form.matches("[data-lesson-exam]")) return;
    event.preventDefault();
    if (form.dataset.marked === "true") return;
    const lessonId = form.dataset.lessonExam;
    const paper = data[lessonId];
    const answers = new FormData(form);
    if (paper.some((_, index) => !answers.has("question-" + index))) return;
    const score = paper.reduce((sum, question, index) => {
      const correct = Number(answers.get("question-" + index)) === question.answer;
      const box = form.querySelector('[data-question="' + index + '"]');
      box.querySelectorAll("input").forEach(input => { input.disabled = true; });
      const result = box.querySelector("[data-question-result]");
      result.hidden = false;
      result.innerHTML = '<p class="feedback" data-state="' + (correct ? "correct" : "incorrect") + '">' +
        (correct ? "Correct." : "Incorrect.") + " Correct choice: " + renderText(question.choices[question.answer]) + '</p>' +
        '<ol class="exam-steps" aria-live="polite">' + question.steps.map(step => '<li hidden>' + renderText(step) + '</li>').join("") +
        '</ol><div class="actions"><button type="button" data-step-next>Reveal first step</button>' +
        '<button type="button" data-step-all>Show all steps</button></div>';
      return sum + Number(correct);
    }, 0);
    if (!Number.isInteger(best[lessonId]) || score > best[lessonId]) {
      best[lessonId] = score;
      try { localStorage.setItem(storageKey, JSON.stringify(best)); } catch {}
    }
    form.dataset.marked = "true";
    form.querySelector('button[type="submit"]').hidden = true;
    form.querySelector("[data-exam-retry]").hidden = false;
    const review = form.querySelector("[data-exam-review]");
    review.hidden = false;
    review.textContent = score < paper.length ? "Review first mistake" : "Review the working";
    form.closest(".lesson-exam").querySelector("[data-prior-best]").textContent =
      "Best score: " + best[lessonId] + "/" + paper.length + ".";
    const status = form.querySelector("[data-exam-score]");
    status.textContent = "You scored " + score + "/" + paper.length + ". Open the tutor’s working under any question.";
    status.focus({preventScroll: true});
  });

  document.addEventListener("click", event => {
    if (event.target.closest("[data-exam-jump]")) {
      const title = document.querySelector(".lesson-exam h2");
      title?.focus();
      return;
    }
    const button = event.target.closest("[data-step-next],[data-step-all],[data-exam-retry],[data-exam-review]");
    if (!button) return;
    if (button.matches("[data-exam-retry]")) {
      const form = button.closest("form");
      form.querySelector("[data-exam-questions]").innerHTML = questionHtml(form.dataset.lessonExam);
      form.querySelector('button[type="submit"]').hidden = false;
      form.querySelector("[data-exam-score]").textContent = "";
      form.querySelector("[data-exam-review]").hidden = true;
      button.hidden = true;
      form.dataset.marked = "false";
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
    next.textContent = finished ? "All steps revealed" : "Reveal next step";
    next.disabled = finished;
    result.querySelector("[data-step-all]").disabled = finished;
  });

  window.lessonExams = { render };
})();

(() => {
  "use strict";
  const query = new URLSearchParams(location.search);
  const day = query.get("day");
  const mode = query.get("mode");
  const sequence = (query.get("lessons") || "").split(",").filter(id => /^[a-z0-9-]+$/.test(id));
  const validPlan = /^(?:[1-9]|1[01])$/.test(day || "") && ["both","physics","maths"].includes(mode);
  const returnUrl = validPlan ? "../index.html#plan/" + mode + "/" + day : null;
  if (returnUrl) {
    const nav = document.querySelector('header nav a[href*="#plan"]');
    if (nav) nav.href = returnUrl;
  }

  function fromPlan(lessonId) {
    const index = sequence.indexOf(lessonId);
    if (!validPlan || index < 0) return null;
    return {
      next: sequence[index + 1],
      back: returnUrl,
    };
  }

  document.addEventListener("click", event => {
    if (!event.target.closest("[data-video-jump]")) return;
    const title = document.querySelector(".lesson-video h2");
    if (title) {
      title.scrollIntoView({block:"start"});
      title.focus({preventScroll:true});
    }
  });
  window.studyNavigation = {fromPlan};
})();

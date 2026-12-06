(() => {
  "use strict";

  function read(subject) {
    try {
      return JSON.parse(localStorage.getItem("study-hub-progress-" + subject)) ?? {};
    } catch {
      return {};
    }
  }

  function save(subject, value) {
    try {
      localStorage.setItem("study-hub-progress-" + subject, JSON.stringify(value));
    } catch {}
  }

  function recordChapter(subject, chapter) {
    const saved = read(subject);
    if (saved.chapter !== chapter) save(subject, { ...saved, chapter });
  }

  function lastLesson(subject) {
    const key = subject === "physics" ? "physics-study-room-v1" : "pure-maths-1-study-room-v1";
    try { return JSON.parse(localStorage.getItem(key))?.recent ?? ""; } catch { return ""; }
  }

  function recordVideo(subject, file, chapter, finished = false) {
    const saved = read(subject);
    const watched = saved.watched ?? {};
    if (finished) watched[file] = true;
    save(subject, { chapter, recent: file, watched });
  }

  window.studyProgress = { read, recordChapter, recordVideo, lastLesson };
})();

(() => {
  "use strict";

  const videos = {"p1-1-1": {"title": "Rational Indices", "provider": "WMA11 Full Classroom · 8:00", "url": "videos/p1-1-1.mp4", "local": true, "focus": "Rational Indices", "version": "17798133"}, "p1-1-10": {"title": "Expanding and Factorising Polynomials", "provider": "WMA11 Full Classroom · 9:44", "url": "videos/p1-1-10.mp4", "local": true, "focus": "Expanding and Factorising Polynomials", "version": "686cb8e5"}, "p1-1-2": {"title": "Surds and Exact Answers", "provider": "WMA11 Full Classroom · 7:47", "url": "videos/p1-1-2.mp4", "local": true, "focus": "Surds and Exact Answers", "version": "128a2318"}, "p1-1-5": {"title": "Completing the Square and Quadratic Graphs", "provider": "WMA11 Full Classroom · 8:11", "url": "videos/p1-1-5.mp4", "local": true, "focus": "Completing the Square and Quadratic Graphs", "version": "c7bd09ed"}, "p1-1-3": {"title": "Completing the Square and Quadratic Graphs", "provider": "WMA11 Full Classroom · 8:11", "url": "videos/p1-1-5.mp4", "local": true, "focus": "Completing the Square and Quadratic Graphs", "version": "c7bd09ed"}, "p1-1-4": {"title": "Quadratic Equations and the Discriminant", "provider": "WMA11 Full Classroom · 10:06", "url": "videos/p1-1-4.mp4", "local": true, "focus": "Quadratic Equations and the Discriminant", "version": "16933ed3"}, "p1-1-6": {"title": "Simultaneous Equations and Intersections", "provider": "WMA11 Full Classroom · 7:31", "url": "videos/p1-1-6.mp4", "local": true, "focus": "Simultaneous Equations and Intersections", "version": "3478f2fe"}, "p1-1-9": {"title": "Linear and Quadratic Inequalities", "provider": "WMA11 Full Classroom · 7:48", "url": "videos/p1-1-9.mp4", "local": true, "focus": "Linear and Quadratic Inequalities", "version": "17a44dfa"}, "p1-1-7": {"title": "Linear and Quadratic Inequalities", "provider": "WMA11 Full Classroom · 7:48", "url": "videos/p1-1-9.mp4", "local": true, "focus": "Linear and Quadratic Inequalities", "version": "17a44dfa"}, "p1-1-8": {"title": "Shading Graphical Inequalities", "provider": "WMA11 Full Classroom · 7:33", "url": "videos/p1-1-8.mp4", "local": true, "focus": "Shading Graphical Inequalities", "version": "5e59d903"}, "p1-1-11": {"title": "Cubic and Reciprocal Graphs", "provider": "WMA11 Full Classroom · 7:57", "url": "videos/p1-1-11.mp4", "local": true, "focus": "Cubic and Reciprocal Graphs", "version": "f66635dd"}, "p1-1-12": {"title": "Graph Transformations", "provider": "WMA11 Full Classroom · 9:35", "url": "videos/p1-1-12.mp4", "local": true, "focus": "Graph Transformations", "version": "54acaa79"}, "p1-2-1": {"title": "Straight Lines", "provider": "WMA11 Full Classroom · 9:58", "url": "videos/p1-2-1.mp4", "local": true, "focus": "Straight Lines", "version": "f1e7d4d7"}, "p1-2-2": {"title": "Straight Lines", "provider": "WMA11 Full Classroom · 9:58", "url": "videos/p1-2-1.mp4", "local": true, "focus": "Straight Lines", "version": "f1e7d4d7"}, "p1-3-1": {"title": "Non-right-angled Triangles", "provider": "WMA11 Full Classroom · 9:29", "url": "videos/p1-3-1.mp4", "local": true, "focus": "Non-right-angled Triangles", "version": "415fc0a8"}, "p1-3-3": {"title": "Sine, Cosine and Tangent Graphs", "provider": "WMA11 Full Classroom · 8:49", "url": "videos/p1-3-3.mp4", "local": true, "focus": "Sine, Cosine and Tangent Graphs", "version": "a71b1020"}, "p1-3-2": {"title": "Radians, Arc Lengths and Sectors", "provider": "WMA11 Full Classroom · 9:45", "url": "videos/p1-3-2.mp4", "local": true, "focus": "Radians, Arc Lengths and Sectors", "version": "642b0d18"}, "p1-4-1": {"title": "Differentiation, Tangents and Normals", "provider": "WMA11 Full Classroom · 8:14", "url": "videos/p1-4-1.mp4", "local": true, "focus": "Differentiation, Tangents and Normals", "version": "c7a1eed3"}, "p1-4-2": {"title": "Differentiation, Tangents and Normals", "provider": "WMA11 Full Classroom · 8:14", "url": "videos/p1-4-1.mp4", "local": true, "focus": "Differentiation, Tangents and Normals", "version": "c7a1eed3"}, "p1-4-3": {"title": "Differentiation, Tangents and Normals", "provider": "WMA11 Full Classroom · 8:14", "url": "videos/p1-4-1.mp4", "local": true, "focus": "Differentiation, Tangents and Normals", "version": "c7a1eed3"}, "p1-5-1": {"title": "Indefinite Integration and Recovering A Curve", "provider": "WMA11 Full Classroom · 10:15", "url": "videos/p1-5-1.mp4", "local": true, "focus": "Indefinite Integration and Recovering A Curve", "version": "a6a829ed"}, "p1-5-2": {"title": "Indefinite Integration and Recovering A Curve", "provider": "WMA11 Full Classroom · 10:15", "url": "videos/p1-5-1.mp4", "local": true, "focus": "Indefinite Integration and Recovering A Curve", "version": "a6a829ed"}};
  const chapters = [{"id": "chapter-1", "title": "Algebraic expressions", "number": 1, "sections": [{"id": "chapter-1", "title": "Algebraic expressions", "ids": ["p1-1-1", "p1-1-10", "p1-1-2"]}]}, {"id": "chapter-2", "title": "Quadratics", "number": 2, "sections": [{"id": "chapter-2", "title": "Quadratics", "ids": ["p1-1-5", "p1-1-3", "p1-1-4"]}]}, {"id": "chapter-3", "title": "Equations and inequalities", "number": 3, "sections": [{"id": "chapter-3", "title": "Equations and inequalities", "ids": ["p1-1-6", "p1-1-9", "p1-1-7", "p1-1-8"]}]}, {"id": "chapter-4", "title": "Graphs and transformations", "number": 4, "sections": [{"id": "chapter-4", "title": "Graphs and transformations", "ids": ["p1-1-11", "p1-1-12"]}]}, {"id": "chapter-5", "title": "Straight line graphs", "number": 5, "sections": [{"id": "chapter-5", "title": "Straight line graphs", "ids": ["p1-2-1", "p1-2-2"]}]}, {"id": "chapter-6", "title": "Trigonometric ratios", "number": 6, "sections": [{"id": "chapter-6", "title": "Trigonometric ratios", "ids": ["p1-3-1", "p1-3-3"]}]}, {"id": "chapter-7", "title": "Radians", "number": 7, "sections": [{"id": "chapter-7", "title": "Radians", "ids": ["p1-3-2"]}]}, {"id": "chapter-8", "title": "Differentiation", "number": 8, "sections": [{"id": "chapter-8", "title": "Differentiation", "ids": ["p1-4-1", "p1-4-2", "p1-4-3"]}]}, {"id": "chapter-9", "title": "Integration", "number": 9, "sections": [{"id": "chapter-9", "title": "Integration", "ids": ["p1-5-1", "p1-5-2"]}]}];
  const subject = "maths";
  window.lessonChapters = chapters;
  const chapterFor = id => chapters.find(chapter => chapter.sections.some(section => section.ids.includes(id)));
  const escape = value => String(value).replace(/[&<>"']/g, char =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const timeLabel = seconds => {
    const total = Math.max(0, Math.floor(seconds));
    return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
  };

  window.lessonVideo = lessonId => {
    const lesson = videos[lessonId];
    if (!lesson) return "";
    const file = escape(lesson.url + "?v=" + lesson.version);
    return `
      <section class="panel lesson-video" aria-label="Video help">
        <h2 tabindex="-1">Video help</h2>
        <p class="lesson-video-title">${escape(lesson.focus)}</p>
        <lesson-player role="group" aria-label="${escape(lesson.title)} video player">
          <div class="lesson-player-stage">
            <video controls playsinline preload="none" src="${file}" data-video-file="${escape(lesson.url)}"
              data-video-chapter="${escape(chapterFor(lessonId)?.id ?? "")}" aria-label="${escape(lesson.title)}">
              <a href="${file}">Open video file</a>
            </video>
            <button type="button" class="lesson-player-start" hidden>Play video</button>
          </div>
          <div class="lesson-player-controls" hidden>
            <div class="lesson-player-seek">
              <span data-current>0:00</span>
              <input data-seek type="range" min="0" max="1" value="0" step="any" aria-label="Playback position" disabled>
              <span data-duration>–:––</span>
            </div>
            <div class="lesson-player-actions">
              <button type="button" data-play>Play</button>
              <button type="button" data-skip="-10" aria-label="Back 10 seconds" disabled>−10s</button>
              <button type="button" data-skip="10" aria-label="Forward 10 seconds" disabled>+10s</button>
              <div class="lesson-player-audio">
                <button type="button" data-mute>Mute</button>
                <input data-volume type="range" min="0" max="1" value="1" step="0.05" aria-label="Volume" aria-valuetext="100 percent">
              </div>
              <select data-speed aria-label="Playback speed">
                <option value="0.75">0.75×</option>
                <option value="1" selected>1×</option>
                <option value="1.25">1.25×</option>
                <option value="1.5">1.5×</option>
                <option value="2">2×</option>
              </select>
              <button type="button" data-fullscreen>Full screen</button>
            </div>
          </div>
          <p class="lesson-player-message" role="status" hidden>
            <span></span> <a href="${file}">Open video file</a>
          </p>
        </lesson-player>
        <p class="muted">${escape(lesson.provider)}</p>
      </section>`;
  };

  window.watchLessonVideo = (main, lesson, lessons, paragraph) => {
    const video = videos[lesson.id];
    if (!video) return false;
    const related = lessons.filter(item => videos[item.id]?.url === video.url);
    const chapter = chapterFor(lesson.id);
    window.studyProgress.recordVideo(subject, video.url, chapter?.id ?? null);
    const library = "../index.html#videos/" + subject;
    main.innerHTML = `
      <a href="${library}" class="crumb">Back to videos</a>
      <header class="page-head">
        ${chapter ? '<p class="eyebrow">Chapter ' + chapter.number + ' · ' + escape(chapter.title) + '</p>' : ''}
        <h1>${escape(video.title)}</h1>
      </header>
      <div class="stack watch-lesson">
        ${window.lessonVideo(lesson.id)}
        <div class="actions">
          <button type="button" class="primary" data-start-video-quiz>Start quiz</button>
          <a class="button" href="#lesson/${escape(lesson.id)}">Read lesson notes</a>
        </div>
        <div class="stack" data-video-quizzes hidden>
          <h2 tabindex="-1">Video quiz</h2>
          ${related.map(item => `
            <div class="stack">
              ${related.length > 1 ? "<h3>" + escape(item.title) + "</h3>" : ""}
              ${window.lessonExams.render(item, paragraph)}
            </div>`).join("")}
          <div><a class="button" href="${library}">Choose another video</a></div>
        </div>
      </div>`;
    const media = main.querySelector("video");
    const quizzes = main.querySelector("[data-video-quizzes]");
    const button = main.querySelector("[data-start-video-quiz]");
    const showQuiz = async () => {
      if (!quizzes.hidden) return;
      media.pause();
      quizzes.hidden = false;
      button.hidden = true;
      if (document.fullscreenElement?.contains(media)) {
        try { await document.exitFullscreen(); } catch {}
      }
      if (quizzes.isConnected) {
        const title = quizzes.querySelector("h2");
        title.scrollIntoView({block:"start"});
        title.focus({preventScroll:true});
      }
    };
    media.addEventListener("ended", showQuiz);
    button.addEventListener("click", showQuiz);
    return true;
  };

  class LessonPlayer extends HTMLElement {
    connectedCallback() {
      if (!this.updateFullscreen) this.setup();
      this.ownerDocument.addEventListener("fullscreenchange", this.updateFullscreen);
      this.updateFullscreen();
    }

    disconnectedCallback() {
      this.ownerDocument.removeEventListener("fullscreenchange", this.updateFullscreen);
      this.querySelector("video").pause();
    }

    setup() {
      const video = this.querySelector("video");
      const start = this.querySelector(".lesson-player-start");
      const play = this.querySelector("[data-play]");
      const seek = this.querySelector("[data-seek]");
      const current = this.querySelector("[data-current]");
      const duration = this.querySelector("[data-duration]");
      const mute = this.querySelector("[data-mute]");
      const volume = this.querySelector("[data-volume]");
      const speed = this.querySelector("[data-speed]");
      const fullscreen = this.querySelector("[data-fullscreen]");
      const skip = this.querySelectorAll("[data-skip]");
      const message = this.querySelector(".lesson-player-message");
      const report = text => {
        message.querySelector("span").textContent = text;
        message.hidden = !text;
      };

      const syncTime = () => {
        const ready = Number.isFinite(video.duration) && video.duration > 0;
        seek.disabled = !ready;
        skip.forEach(button => { button.disabled = !ready; });
        current.textContent = timeLabel(video.currentTime);
        if (!ready) return;
        duration.textContent = timeLabel(video.duration);
        seek.max = video.duration;
        seek.value = video.currentTime;
        seek.style.setProperty("--position", (video.currentTime / video.duration * 100) + "%");
        seek.setAttribute("aria-valuetext", current.textContent + " of " + duration.textContent);
      };
      const syncPlay = () => {
        if (!video.paused && this.ownerDocument.activeElement === start) play.focus({ preventScroll: true });
        start.hidden = !video.paused || (video.currentTime > 0 && !video.ended);
        start.textContent = video.ended ? "Replay video" : "Play video";
        play.textContent = video.paused ? "Play" : "Pause";
      };
      const togglePlay = async () => {
        if (!video.paused) {
          video.pause();
          return;
        }
        report("");
        try {
          await video.play();
        } catch (error) {
          if (this.isConnected && error.name !== "AbortError") report("This video could not start.");
        }
      };

      this.updateFullscreen = () => {
        fullscreen.textContent = this.ownerDocument.fullscreenElement === this ? "Exit full screen" : "Full screen";
      };
      fullscreen.hidden = !this.ownerDocument.fullscreenEnabled && typeof video.webkitEnterFullscreen !== "function";
      fullscreen.addEventListener("click", async () => {
        try {
          if (this.ownerDocument.fullscreenElement === this) {
            await this.ownerDocument.exitFullscreen();
          } else if (this.ownerDocument.fullscreenEnabled && this.requestFullscreen) {
            await this.requestFullscreen();
          } else if (video.webkitEnterFullscreen) {
            video.webkitEnterFullscreen();
          }
        } catch {
          report("Full screen is unavailable in this browser.");
        }
      });

      for (const target of [start, play, video]) target.addEventListener("click", togglePlay);
      for (const event of ["play", "pause", "ended", "seeked"]) video.addEventListener(event, syncPlay);
      for (const event of ["loadedmetadata", "durationchange", "timeupdate"]) video.addEventListener(event, syncTime);
      seek.addEventListener("input", () => { video.currentTime = Number(seek.value); });
      skip.forEach(button => button.addEventListener("click", () => {
        video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + Number(button.dataset.skip)));
      }));
      mute.addEventListener("click", () => {
        if (video.volume === 0) {
          video.volume = 1;
          video.muted = false;
        } else {
          video.muted = !video.muted;
        }
      });
      volume.addEventListener("input", () => {
        video.volume = Number(volume.value);
        video.muted = false;
      });
      video.addEventListener("volumechange", () => {
        const silent = video.muted || video.volume === 0;
        mute.textContent = silent ? "Unmute" : "Mute";
        volume.value = silent ? "0" : video.volume;
        volume.setAttribute("aria-valuetext", Math.round(Number(volume.value) * 100) + " percent");
      });
      speed.addEventListener("change", () => { video.playbackRate = Number(speed.value); });
      video.addEventListener("error", () => report("This video could not load."));
      video.addEventListener("play", () => window.studyProgress.recordVideo(subject, video.dataset.videoFile, video.dataset.videoChapter));
      video.addEventListener("ended", () => window.studyProgress.recordVideo(subject, video.dataset.videoFile, video.dataset.videoChapter, true));

      video.controls = false;
      this.querySelector(".lesson-player-controls").hidden = false;
      syncPlay();
      syncTime();
    }
  }

  customElements.define("lesson-player", LessonPlayer);
})();

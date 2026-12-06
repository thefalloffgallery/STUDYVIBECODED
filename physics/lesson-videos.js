(() => {
  "use strict";

  const videos = {"velocity-and-acceleration": {"title": "Velocity and Acceleration", "provider": "WPH11 Full Classroom · 8:11", "url": "videos/velocity-and-acceleration.mp4", "local": true, "focus": "1A.1 · Velocity and acceleration", "version": "8e59dc2b"}, "motion-graphs": {"title": "Motion Graphs", "provider": "WPH11 Full Classroom · 8:31", "url": "videos/motion-graphs.mp4", "local": true, "focus": "1A.2 · Motion graphs", "version": "0dde5f73"}, "adding-forces": {"title": "Adding Forces", "provider": "WPH11 Full Classroom · 7:24", "url": "videos/adding-forces.mp4", "local": true, "focus": "1A.3 · Adding forces", "version": "c6d88ec0"}, "moments": {"title": "Moments", "provider": "WPH11 Full Classroom · 8:01", "url": "videos/moments.mp4", "local": true, "focus": "1A.4 · Moments", "version": "e8ccc931"}, "newton-s-laws-of-motion": {"title": "Newton’s Laws of Motion", "provider": "WPH11 Full Classroom · 7:54", "url": "videos/newton-s-laws-of-motion.mp4", "local": true, "focus": "1A.5 · Newton’s laws of motion", "version": "7126d1c8"}, "kinematics-equations": {"title": "Kinematics Equations", "provider": "WPH11 Full Classroom · 8:16", "url": "videos/kinematics-equations.mp4", "local": true, "focus": "1A.6 · Kinematics equations", "version": "98556c17"}, "resolving-vectors": {"title": "Resolving Vectors", "provider": "WPH11 Full Classroom · 8:00", "url": "videos/resolving-vectors.mp4", "local": true, "focus": "1A.7 · Resolving vectors", "version": "926c5236"}, "projectiles": {"title": "Projectiles", "provider": "WPH11 Full Classroom · 9:04", "url": "videos/projectiles.mp4", "local": true, "focus": "1A.8 · Projectiles", "version": "a75d1506"}, "gravitational-potential-and-kinetic-energies": {"title": "Gravitational Potential and Kinetic Energies", "provider": "WPH11 Full Classroom · 8:28", "url": "videos/gravitational-potential-and-kinetic-energies.mp4", "local": true, "focus": "1B.1 · Gravitational potential and kinetic energies", "version": "babf3c1b"}, "work-and-power": {"title": "Work and Power", "provider": "WPH11 Full Classroom · 7:38", "url": "videos/work-and-power.mp4", "local": true, "focus": "1B.2 · Work and power", "version": "1d37e5b8"}, "momentum": {"title": "Momentum", "provider": "WPH11 Full Classroom · 7:24", "url": "videos/momentum.mp4", "local": true, "focus": "1C.1 · Momentum", "version": "da79ee23"}, "conservation-of-linear-momentum": {"title": "Conservation of Linear Momentum", "provider": "WPH11 Full Classroom · 7:40", "url": "videos/conservation-of-linear-momentum.mp4", "local": true, "focus": "1C.2 · Conservation of linear momentum", "version": "a56a95ba"}, "fluids-density-and-upthrust": {"title": "Fluids, Density and Upthrust", "provider": "WPH11 Full Classroom · 7:27", "url": "videos/fluids-density-and-upthrust.mp4", "local": true, "focus": "2A.1 · Fluids, density and upthrust", "version": "3fbd4de5"}, "fluid-movement": {"title": "Fluid Movement", "provider": "WPH11 Full Classroom · 7:01", "url": "videos/fluid-movement.mp4", "local": true, "focus": "2A.2 · Fluid movement", "version": "81ac7c8b"}, "viscosity": {"title": "Viscosity", "provider": "WPH11 Full Classroom · 7:23", "url": "videos/viscosity.mp4", "local": true, "focus": "2A.3 · Viscosity", "version": "28f5b802"}, "terminal-velocity": {"title": "Terminal Velocity", "provider": "WPH11 Full Classroom · 8:19", "url": "videos/terminal-velocity.mp4", "local": true, "focus": "2A.4 · Terminal velocity", "version": "7e274241"}, "hooke-s-law": {"title": "Hooke’s Law", "provider": "WPH11 Full Classroom · 8:02", "url": "videos/hooke-s-law.mp4", "local": true, "focus": "2B.1 · Hooke’s law", "version": "16165232"}, "stress-strain-and-the-young-modulus": {"title": "Stress, Strain and the Young Modulus", "provider": "WPH11 Full Classroom · 8:05", "url": "videos/stress-strain-and-the-young-modulus.mp4", "local": true, "focus": "2B.2 · Stress, strain and the Young modulus", "version": "65512bbe"}, "stress-strain-graphs": {"title": "Stress–strain Graphs", "provider": "WPH11 Full Classroom · 8:06", "url": "videos/stress-strain-graphs.mp4", "local": true, "focus": "2B.3 · Stress–strain graphs", "version": "1589a1fe"}};
  const chapters = [{"id": "mechanics", "title": "Mechanics", "number": 1, "sections": [{"title": "1A Motion", "ids": ["velocity-and-acceleration", "motion-graphs", "adding-forces", "moments", "newton-s-laws-of-motion", "kinematics-equations", "resolving-vectors", "projectiles"]}, {"title": "1B Energy", "ids": ["gravitational-potential-and-kinetic-energies", "work-and-power"]}, {"title": "1C Momentum", "ids": ["momentum", "conservation-of-linear-momentum"]}]}, {"id": "materials", "title": "Materials", "number": 2, "sections": [{"title": "2A Fluids", "ids": ["fluids-density-and-upthrust", "fluid-movement", "viscosity", "terminal-velocity"]}, {"title": "2B Solid Material Properties", "ids": ["hooke-s-law", "stress-strain-and-the-young-modulus", "stress-strain-graphs"]}]}];
  const subject = "physics";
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

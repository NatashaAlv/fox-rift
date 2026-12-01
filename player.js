document.addEventListener("DOMContentLoaded", () => {
  const frame = document.querySelector("#site-frame");
  const music = document.querySelector("#background-music");
  const pageSfx = document.querySelector("#page-sfx");
  const audioMode = document.querySelector("#audio-mode");
  const sfxToggle = document.querySelector("#sfx-toggle");
  const muteToggle = document.querySelector("#mute-toggle");
  const musicToggle = document.querySelector("#music-toggle");
  const pageRoutes = new Set([
    "index.html",
    "home.html",
    "projects.html",
    "about.html",
    "contact.html",
    "project-1.html",
    "project-2.html",
    "project-3.html",
    "project-4.html",
  ]);
  const pageSfxTracks = {
    "home.html": { src: "sfx/home_wind.mp3", volume: 0.25, loop: true },
    "projects.html": { src: "sfx/projects_chimes.wav", volume: 0.3, loop: true },
    "project-1.html": { src: "sfx/projects_chimes.wav", volume: 0.3, loop: true },
    "project-2.html": { src: "sfx/projects_chimes.wav", volume: 0.3, loop: true },
    "project-3.html": { src: "sfx/projects_chimes.wav", volume: 0.3, loop: true },
    "project-4.html": { src: "sfx/projects_chimes.wav", volume: 0.3, loop: true },
  };
  const appRoot = new URL(".", window.location.href);
  const requestedRoute =
    new URLSearchParams(window.location.search).get("page") || "index.html";
  let selectedAudioMode = "music";
  let soundEffectsEnabled = false;
  let userPausedMusic = false;
  let musicStartPending = false;
  let activePageName;

  const getPageUrl = (route) => {
    const pageUrl = new URL(route, appRoot);
    const pageName = pageUrl.pathname.slice(appRoot.pathname.length);
    if (pageUrl.origin !== window.location.origin || !pageRoutes.has(pageName)) {
      return new URL("index.html", appRoot);
    }

    return pageUrl;
  };
  activePageName = getPageUrl(requestedRoute).pathname.slice(appRoot.pathname.length);
  const updateAudioMode = () => {
    sfxToggle.setAttribute("aria-pressed", String(selectedAudioMode === "sfx"));
    muteToggle.setAttribute("aria-pressed", String(selectedAudioMode === "mute"));
    musicToggle.setAttribute(
      "aria-pressed",
      String(selectedAudioMode === "music")
    );
  };
  const startBackgroundMusic = () => {
    if (
      soundEffectsEnabled ||
      userPausedMusic ||
      musicStartPending ||
      !music.paused
    ) {
      return;
    }

    musicStartPending = true;
    const playback = music.play();
    if (playback) {
      playback
        .then(() => {
          musicStartPending = false;
        })
        .catch((error) => {
          musicStartPending = false;
          if (!["NotAllowedError", "AbortError"].includes(error.name)) {
            console.error("Unable to start background music.", error);
          }
        });
    } else {
      musicStartPending = false;
    }
  };
  const stopCurrentSoundEffects = () => {
    frame.contentWindow.stopSoundEffects?.();
  };
  const syncPageSfx = ({ restart = false } = {}) => {
    const track = soundEffectsEnabled ? pageSfxTracks[activePageName] : null;
    if (!track) {
      pageSfx.pause();
      return;
    }

    if (pageSfx.getAttribute("src") !== track.src) {
      pageSfx.pause();
      pageSfx.src = track.src;
    }
    pageSfx.volume = track.volume;
    pageSfx.loop = track.loop;
    if (restart) {
      pageSfx.currentTime = 0;
    }
    if (restart || pageSfx.paused) {
      const playback = pageSfx.play();
      if (playback) {
        playback.catch((error) => {
          if (!["NotAllowedError", "AbortError"].includes(error.name)) {
            console.error("Unable to start page sound effects.", error);
          }
        });
      }
    }
  };
  const setAudioMode = (mode) => {
    selectedAudioMode = mode;
    soundEffectsEnabled = mode === "sfx";

    if (mode === "music") {
      userPausedMusic = false;
      stopCurrentSoundEffects();
    } else {
      userPausedMusic = true;
      music.pause();
      if (mode === "mute") {
        stopCurrentSoundEffects();
      }
    }

    syncPageSfx({ restart: mode === "sfx" });
    updateAudioMode();
    if (mode === "music") {
      startBackgroundMusic();
    }
  };

  window.startBackgroundMusic = startBackgroundMusic;
  window.areSoundEffectsEnabled = () => soundEffectsEnabled;
  music.volume = 0.3;
  music.addEventListener("error", () => {
    console.error("Unable to load background music.", music.error);
  });
  pageSfx.addEventListener("error", () => {
    console.error("Unable to load page sound effects.", pageSfx.error);
  });
  sfxToggle.addEventListener("click", () => {
    setAudioMode("sfx");
  });
  muteToggle.addEventListener("click", () => {
    setAudioMode("mute");
  });
  musicToggle.addEventListener("click", () => {
    setAudioMode("music");
  });
  audioMode.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) {
      return;
    }

    const buttons = [...audioMode.querySelectorAll("button")];
    const currentIndex = buttons.indexOf(document.activeElement);
    if (currentIndex === -1) {
      return;
    }

    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (currentIndex + direction + buttons.length) % buttons.length;
    buttons[nextIndex].focus();
    buttons[nextIndex].click();
  });
  updateAudioMode();

  frame.addEventListener("load", () => {
    const pageUrl = new URL(frame.contentWindow.location.href);
    const pageName = pageUrl.pathname.slice(appRoot.pathname.length);
    if (pageUrl.origin !== window.location.origin || !pageRoutes.has(pageName)) {
      return;
    }

    window.history.replaceState(
      { persistentMusic: true },
      "",
      `${pageUrl.pathname}${pageUrl.search}${pageUrl.hash}`
    );
    activePageName = pageName;
    syncPageSfx();
  });

  frame.src = getPageUrl(requestedRoute).href;
  startBackgroundMusic();
});

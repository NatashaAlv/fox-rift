document.addEventListener("DOMContentLoaded", () => {
  const frame = document.querySelector("#site-frame");
  const music = document.querySelector("#background-music");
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
  const appRoot = new URL(".", window.location.href);
  const requestedRoute =
    new URLSearchParams(window.location.search).get("page") || "index.html";
  let selectedAudioMode = "music";
  let soundEffectsEnabled = false;
  let userPausedMusic = false;
  let musicStartPending = false;

  const getPageUrl = (route) => {
    const pageUrl = new URL(route, appRoot);
    const pageName = pageUrl.pathname.slice(appRoot.pathname.length);
    if (pageUrl.origin !== window.location.origin || !pageRoutes.has(pageName)) {
      return new URL("index.html", appRoot);
    }

    return pageUrl;
  };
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
  });

  frame.src = getPageUrl(requestedRoute).href;
  startBackgroundMusic();
});

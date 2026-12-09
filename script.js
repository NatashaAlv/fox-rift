document.addEventListener("DOMContentLoaded", () => {
  const hasParentPlayer =
    window.parent !== window &&
    document.referrer &&
    new URL(document.referrer).origin === window.location.origin &&
    typeof window.parent.startBackgroundMusic === "function" &&
    typeof window.parent.areSoundEffectsEnabled === "function";
  const loadingScreen = document.querySelector(".loading-screen");
  const loadingFrame = loadingScreen?.querySelector(".loading-screen-frame");
  const loadingFrameSources = [
    "img/loading_1.png",
    "img/loading_2.png",
    "img/loading_3.png",
    "img/loading_4.png",
  ];
  let loadingFrameIndex = 0;
  let loadingAnimationTimer;
  const createSound = (source) => {
    const sound = new Audio(source);
    sound.preload = "auto";
    return sound;
  };
  const clickSound = createSound("sfx/click.wav");
  const doorClickSound = createSound("sfx/door_click.wav");
  const stepSound = createSound("sfx/step.wav");
  const loadingSound = createSound("sfx/loading.wav");
  const soundEffects = [clickSound, doorClickSound, stepSound, loadingSound];
  const loadingSoundDelay = 500;
  const clickNavigationDelay = 200;
  const doorNavigationDelay = 1500;
  const doorSelector =
    ".door-link, .door-card, .project-door, .projects-exit, .about-exit, .contact-exit, .project-detail-exit";
  let loadingSoundTimer;
  const stopSoundEffects = () => {
    soundEffects.forEach((sound) => {
      sound.pause();
      sound.currentTime = 0;
    });
  };
  window.stopSoundEffects = stopSoundEffects;
  const canPlaySoundEffects = () =>
    !hasParentPlayer ||
    window.parent.areSoundEffectsEnabled?.() === true;
  const playSound = (sound) => {
    if (!canPlaySoundEffects()) {
      return;
    }

    sound.pause();
    sound.currentTime = 0;
    const playback = sound.play();
    if (playback) {
      playback.catch((error) => {
        console.error(`Unable to play ${sound.src}`, error);
      });
    }
  };

  document.addEventListener(
    "click",
    (event) => {
      if (event.button !== 0 || !(event.target instanceof Element)) {
        return;
      }

      if (hasParentPlayer) {
        window.parent.startBackgroundMusic?.();
      }

      const isDoor = event.target.closest(doorSelector);
      playSound(isDoor ? doorClickSound : clickSound);
    },
    true
  );

  const loadingFrames = loadingFrameSources.map((source) => {
    const image = new Image();
    image.src = source;
    return image;
  });

  const hideLoadingScreen = () => {
    if (!loadingScreen) {
      return;
    }

    clearTimeout(loadingSoundTimer);
    loadingSound.pause();
    loadingSound.currentTime = 0;
    document.body.classList.remove("is-loading");
    loadingScreen.setAttribute("aria-hidden", "true");
    clearInterval(loadingAnimationTimer);
  };
  const showLoadingScreen = ({ playLoadingSound = true } = {}) => {
    if (!loadingScreen || !loadingFrame) {
      return;
    }

    document.body.classList.add("is-loading");
    loadingScreen.setAttribute("aria-hidden", "false");
    clearInterval(loadingAnimationTimer);
    clearTimeout(loadingSoundTimer);
    loadingSound.pause();
    loadingSound.currentTime = 0;
    loadingFrameIndex = 0;
    loadingFrame.src = loadingFrames[loadingFrameIndex].src;

    if (playLoadingSound) {
      loadingSoundTimer = setTimeout(() => {
        if (document.body.classList.contains("is-loading")) {
          playSound(loadingSound);
        }
      }, loadingSoundDelay);
    }

    loadingAnimationTimer = setInterval(() => {
      loadingFrameIndex = (loadingFrameIndex + 1) % loadingFrameSources.length;
      loadingFrame.src = loadingFrames[loadingFrameIndex].src;
    }, 400);
  };

  if (loadingScreen) {
    if (document.body.classList.contains("is-loading")) {
      showLoadingScreen();
    }

    window.addEventListener("load", hideLoadingScreen, { once: true });
    window.addEventListener("pageshow", hideLoadingScreen);
  }

  document.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !(event.target instanceof Element)
    ) {
      return;
    }

    const link = event.target.closest("a[href]");
    if (!link || link.hasAttribute("download")) {
      return;
    }

    const target = link.getAttribute("target");
    if (target && target.toLowerCase() !== "_self") {
      return;
    }

    const destination = new URL(link.href, window.location.href);
    if (
      destination.origin !== window.location.origin ||
      (destination.pathname === window.location.pathname &&
        destination.search === window.location.search)
    ) {
      if (destination.href === window.location.href) {
        event.preventDefault();
      }

      return;
    }

    const isDoor = link.matches(doorSelector);
    event.preventDefault();
    showLoadingScreen({ playLoadingSound: false });
    window.setTimeout(
      () => window.location.assign(destination.href),
      isDoor ? doorNavigationDelay : clickNavigationDelay
    );
  });

  // Add the active style to the current page's navigation link.
  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  document.querySelectorAll(".main-nav a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === currentPage) {
      link.classList.add("active");
    }
  });

  // Show a simple confirmation when the placeholder form is submitted.
  const submitButtons = document.querySelectorAll("form button[type='submit']");
  submitButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      button.textContent = "Sent!";
    });
  });

  const landingPage = document.querySelector("body.landing-page");
  if (landingPage) {
    const landingFoxWrap = landingPage.querySelector(".fox-wrap");
    const landingFox = landingPage.querySelector(".fox");
    const landingDoor = landingPage.querySelector(".door-link");
    const foxFrameDuration = 400;
    const doorWalkSteps = 3;
    let isWalkingToDoor = false;
    let animationTimer;
    let frame = 1;

    landingDoor.addEventListener("click", (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      event.preventDefault();
      if (isWalkingToDoor) {
        return;
      }

      isWalkingToDoor = true;
      const foxRect = landingFoxWrap.getBoundingClientRect();
      const doorRect = landingDoor
        .querySelector(".door")
        .getBoundingClientRect();
      const foxCenter = foxRect.left + foxRect.width / 2;
      const doorCenter = doorRect.left + doorRect.width / 2;
      const distanceToDoor = doorCenter - foxCenter;

      landingFox.classList.toggle("is-facing-left", distanceToDoor < 0);
      landingFox.src = "img/fox_w1.png";
      playSound(stepSound);
      landingFox.alt = "Fox walking";
      landingFoxWrap.classList.add("is-walking-to-door");

      requestAnimationFrame(() => {
        landingFoxWrap.style.transform =
          `translateX(calc(-50% + ${distanceToDoor}px))`;
      });

      animationTimer = setInterval(() => {
        frame = frame === 1 ? 2 : 1;
        landingFox.src = `img/fox_w${frame}.png`;
        playSound(stepSound);
      }, foxFrameDuration);

      setTimeout(() => {
        clearInterval(animationTimer);
        showLoadingScreen();
        setTimeout(() => {
          window.location.assign(landingDoor.href);
        }, 2000);
      }, foxFrameDuration * doorWalkSteps + 100);
    });
  }

  const projectsPage = document.querySelector("body.projects-page");
  if (projectsPage) {
    const carousel = projectsPage.querySelector(".project-carousel");
    const panels = Array.from(carousel.querySelectorAll(".project-panel"));
    const previousButton = projectsPage.querySelector(
      ".project-carousel-button-left"
    );
    const nextButton = projectsPage.querySelector(
      ".project-carousel-button-right"
    );
    const indicators = Array.from(
      projectsPage.querySelectorAll(".project-carousel-dot")
    );
    const requestedDoor = new URLSearchParams(window.location.search).get("door");
    const requestedPanelIndex = panels.findIndex(
      (panel) =>
        panel.querySelector(".project-door").getAttribute("href") ===
        `${requestedDoor}.html`
    );
    let currentPanelIndex = Math.max(requestedPanelIndex, 0);
    let scrollSnapTimer;
    const carouselFocus = Number.parseFloat(
      getComputedStyle(projectsPage).getPropertyValue("--project-carousel-focus")
    ) / 100;

    const getPanelScrollLeft = (panel) =>
      panel.offsetLeft +
      panel.offsetWidth / 2 -
      carousel.clientWidth * carouselFocus;
    const getClosestPanelIndex = () => {
      let closestIndex = 0;

      panels.forEach((panel, index) => {
        if (
          Math.abs(getPanelScrollLeft(panel) - carousel.scrollLeft) <
          Math.abs(
            getPanelScrollLeft(panels[closestIndex]) - carousel.scrollLeft
          )
        ) {
          closestIndex = index;
        }
      });

      return closestIndex;
    };
    const restoreScrollSnap = () => {
      clearTimeout(scrollSnapTimer);
      carousel.classList.remove("is-programmatic-scrolling");
    };
    const scheduleScrollSnapRestore = () => {
      clearTimeout(scrollSnapTimer);
      scrollSnapTimer = window.setTimeout(restoreScrollSnap, 150);
    };
    const updateNavigation = () => {
      previousButton.disabled = currentPanelIndex === 0;
      nextButton.disabled = currentPanelIndex === panels.length - 1;
      panels.forEach((panel, index) => {
        panel.inert = index !== currentPanelIndex;
        panel.classList.toggle("is-before-current", index < currentPanelIndex);
      });
      indicators.forEach((indicator, index) => {
        if (index === currentPanelIndex) {
          indicator.setAttribute("aria-current", "true");
        } else {
          indicator.removeAttribute("aria-current");
        }
      });
    };
    const navigatePanel = (panelIndex) => {
      currentPanelIndex = Math.max(0, Math.min(panels.length - 1, panelIndex));
      carousel.classList.add("is-programmatic-scrolling");
      carousel.scrollLeft = getPanelScrollLeft(panels[currentPanelIndex]);
      updateNavigation();
      scheduleScrollSnapRestore();
    };

    carousel.scrollLeft = getPanelScrollLeft(panels[currentPanelIndex]);
    previousButton.addEventListener("click", () =>
      navigatePanel(currentPanelIndex - 1)
    );
    nextButton.addEventListener("click", () =>
      navigatePanel(currentPanelIndex + 1)
    );
    indicators.forEach((indicator, index) => {
      indicator.addEventListener("click", () => navigatePanel(index));
    });
    carousel.addEventListener("scroll", () => {
      currentPanelIndex = getClosestPanelIndex();
      updateNavigation();
      if (carousel.classList.contains("is-programmatic-scrolling")) {
        scheduleScrollSnapRestore();
      }
    });
    window.addEventListener("resize", () => {
      carousel.scrollLeft = getPanelScrollLeft(panels[currentPanelIndex]);
      updateNavigation();
    });
    updateNavigation();
  }

  // The rest of this code only runs on the home page.
  const homePage = document.querySelector("body.home-page");
  if (!homePage) {
    return;
  }

  const scrollStage = homePage.querySelector(".scroll-stage");
  const homeFoxWrap = homePage.querySelector(".home-fox-wrap");
  const homeFox = homePage.querySelector(".home-fox");
  const panels = Array.from(scrollStage.querySelectorAll(".panel"));
  const doorCards = Array.from(homePage.querySelectorAll(".door-card"));
  const previousButton = homePage.querySelector(".home-side-button-left");
  const nextButton = homePage.querySelector(".home-side-button-right");
  const getPanelScrollLeft = (panel) =>
    panel.offsetLeft + panel.offsetWidth / 2 - scrollStage.clientWidth / 2;
  const getClosestPanelIndex = () => {
    let closestIndex = 0;

    panels.forEach((panel, index) => {
      if (
        Math.abs(getPanelScrollLeft(panel) - scrollStage.scrollLeft) <
        Math.abs(
          getPanelScrollLeft(panels[closestIndex]) - scrollStage.scrollLeft
        )
      ) {
        closestIndex = index;
      }
    });

    return closestIndex;
  };
  const requestedDoor = new URLSearchParams(window.location.search).get("door");
  const requestedPanelIndex = panels.findIndex(
    (panel) =>
      panel.querySelector(".door-card").getAttribute("href") ===
      `${requestedDoor}.html`
  );
  const foxFrameDuration = 400;
  const doorWalkSteps = 3;
  let currentPanelIndex = Math.max(requestedPanelIndex, 0);
  scrollStage.scrollLeft = getPanelScrollLeft(panels[currentPanelIndex]);
  homePage.style.setProperty(
    "--ground-offset",
    `${-scrollStage.scrollLeft}px`
  );
  let previousScrollLeft = scrollStage.scrollLeft;
  let isWalkingToDoor = false;
  let animationTimer;
  let stopTimer;
  let frame = 1;

  const updateBushFocus = () => {
    const foxRect = homeFox.getBoundingClientRect();
    const activeDoor = panels[currentPanelIndex].querySelector(".door-card");
    const doorRect = activeDoor.getBoundingClientRect();
    const isAboutDoor = activeDoor.getAttribute("href") === "about.html";
    const doorRadius = isAboutDoor ? "350px" : "250px";
    const doorOpacity = isAboutDoor ? "0" : "0.18";

    homePage.style.setProperty(
      "--bush-fox-x",
      `${foxRect.left + foxRect.width / 2}px`
    );
    homePage.style.setProperty(
      "--bush-fox-y",
      `${foxRect.top + foxRect.height / 2}px`
    );
    homePage.style.setProperty(
      "--bush-door-x",
      `${doorRect.left + doorRect.width / 2}px`
    );
    homePage.style.setProperty(
      "--bush-door-y",
      `${doorRect.top + doorRect.height / 2}px`
    );
    homePage.style.setProperty("--bush-door-radius", doorRadius);
    homePage.style.setProperty("--bush-door-opacity", doorOpacity);
  };

  const updateNavigation = () => {
    previousButton.disabled = currentPanelIndex === 0;
    nextButton.disabled = currentPanelIndex === panels.length - 1;
    panels.forEach((panel, index) => {
      panel.inert = index !== currentPanelIndex;
    });
    updateBushFocus();
  };

  const navigatePanel = (direction) => {
    currentPanelIndex = Math.max(
      0,
      Math.min(panels.length - 1, currentPanelIndex + direction)
    );
    const panel = panels[currentPanelIndex];

    scrollStage.scrollTo({
      left: getPanelScrollLeft(panel),
      behavior: "smooth",
    });
    updateNavigation();
  };

  previousButton.addEventListener("click", () => navigatePanel(-1));
  nextButton.addEventListener("click", () => navigatePanel(1));
  updateNavigation();

  doorCards.forEach((doorCard) => {
    doorCard.addEventListener("click", (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      if (doorCard.closest(".panel") !== panels[currentPanelIndex]) {
        event.preventDefault();
        return;
      }

      event.preventDefault();
      if (isWalkingToDoor) {
        return;
      }

      isWalkingToDoor = true;
      clearTimeout(stopTimer);
      clearInterval(animationTimer);
      animationTimer = undefined;

      const foxRect = homeFoxWrap.getBoundingClientRect();
      const doorRect = doorCard.getBoundingClientRect();
      const foxCenter = foxRect.left + foxRect.width / 2;
      const doorCenter = doorRect.left + doorRect.width / 2;
      const distanceToDoor = doorCenter - foxCenter;

      homeFox.classList.toggle("is-facing-left", distanceToDoor < 0);
      homeFox.src = "img/fox_w1.png";
      playSound(stepSound);
      homeFox.alt = "Fox walking";
      frame = 1;
      previousButton.disabled = true;
      nextButton.disabled = true;
      homeFoxWrap.classList.add("is-walking-to-door");

      requestAnimationFrame(() => {
        homeFoxWrap.style.transform = `translateX(${distanceToDoor}px)`;
        updateBushFocus();
      });

      animationTimer = setInterval(() => {
        frame = frame === 1 ? 2 : 1;
        homeFox.src = `img/fox_w${frame}.png`;
        playSound(stepSound);
        updateBushFocus();
      }, foxFrameDuration);

      setTimeout(() => {
        clearInterval(animationTimer);
        window.location.assign(doorCard.href);
      }, foxFrameDuration * doorWalkSteps + 100);
    });
  });

  // Put the fox back into its sitting position after scrolling stops.
  const stopFox = () => {
    clearInterval(animationTimer);
    homeFox.src = "img/fox_sit.png";
    homeFox.alt = "Fox sitting";
    homeFox.classList.remove("is-facing-left");
    frame = 1;
    updateBushFocus();
  };

  // Change the ground's texture position to match horizontal scrolling.
  scrollStage.addEventListener("scroll", () => {
    const currentScrollLeft = scrollStage.scrollLeft;
    currentPanelIndex = getClosestPanelIndex();
    homeFox.classList.toggle(
      "is-facing-left",
      currentScrollLeft < previousScrollLeft
    );
    previousScrollLeft = currentScrollLeft;

    homePage.style.setProperty(
      "--ground-offset",
      `${-currentScrollLeft}px`
    );
    updateNavigation();
    clearTimeout(stopTimer);

    // Start the walking animation the first time scrolling begins.
    if (!animationTimer) {
      homeFox.src = "img/fox_w1.png";
      playSound(stepSound);
      homeFox.alt = "Fox walking";
      animationTimer = setInterval(() => {
        frame = frame === 1 ? 2 : 1;
        homeFox.src = `img/fox_w${frame}.png`;
        playSound(stepSound);
      }, foxFrameDuration);
    }

    // Wait briefly so small scroll events do not stop the animation too soon.
    stopTimer = setTimeout(() => {
      stopFox();
      animationTimer = undefined;
    }, 500);
  });

  window.addEventListener("resize", updateNavigation);
});

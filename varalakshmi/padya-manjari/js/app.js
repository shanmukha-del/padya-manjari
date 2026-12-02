(function () {
  // -------------------------------------------------------
  // 1. SPLASH SCREEN
  // -------------------------------------------------------
  const splash = document.getElementById("splash-screen");
  function dismissSplash() {
    if (!splash || splash.classList.contains("splash-hidden")) return;
    splash.classList.add("splash-hidden");
  }
  if (splash) {
    splash.addEventListener("click", dismissSplash);
    window.setTimeout(dismissSplash, 1800);
  }

  // -------------------------------------------------------
  // 2. VIEW SWITCHING (Hardcover Landing <-> Open Book)
  // -------------------------------------------------------
  const landingView = document.getElementById("landing-view");
  const readerView = document.getElementById("reader-view");
  const openBookBtn = document.getElementById("open-book-btn");
  const backToCoverBtn = document.getElementById("back-to-cover-btn");
  const navLinks = document.querySelectorAll("[data-nav-target]");

  function showView(viewName) {
    if (!landingView || !readerView) return;
    if (viewName === "reader") {
      landingView.classList.add("hidden");
      readerView.classList.remove("hidden");
      window.scrollTo({ top: 0, behavior: "smooth" });
      updateActiveNav("padya-sankalanam");
      if (ribbon && bookContainer) {
        updateBookmarkVisuals(activeFolio, true);
      }
    } else {
      readerView.classList.add("hidden");
      landingView.classList.remove("hidden");
      window.scrollTo({ top: 0, behavior: "smooth" });
      updateActiveNav("home");
    }
  }

  function updateActiveNav(activePath) {
    navLinks.forEach((link) => {
      const target = link.getAttribute("data-nav-target");
      if (target === activePath) {
        link.classList.add("bg-primary-container", "text-on-primary", "font-semibold");
        link.classList.remove("text-on-surface-variant");
      } else {
        link.classList.remove("bg-primary-container", "text-on-primary", "font-semibold");
        link.classList.add("text-on-surface-variant");
      }
    });
  }

  if (openBookBtn) {
    openBookBtn.addEventListener("click", () => showView("reader"));
  }
  if (backToCoverBtn) {
    backToCoverBtn.addEventListener("click", (e) => {
      e.preventDefault();
      showView("landing");
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const target = link.getAttribute("data-nav-target");
      if (target === "padya-sankalanam") {
        showView("reader");
      } else if (target === "home") {
        showView("landing");
      } else {
        showView("landing");
        const section = document.getElementById(target);
        if (section) {
          setTimeout(() => section.scrollIntoView({ behavior: "smooth" }), 80);
        }
      }
    });
  });

  // -------------------------------------------------------
  // 3. UI LANGUAGE SWITCHER (తె / EN) for Chrome Labels
  // -------------------------------------------------------
  const langTeBtn = document.getElementById("lang-te-btn");
  const langEnBtn = document.getElementById("lang-en-btn");
  let uiLang = "te";

  function setUiLang(lang) {
    uiLang = lang;
    if (langTeBtn && langEnBtn) {
      if (lang === "te") {
        langTeBtn.classList.add("bg-primary", "text-on-primary", "font-semibold");
        langTeBtn.classList.remove("text-on-surface-variant");
        langEnBtn.classList.remove("bg-primary", "text-on-primary", "font-semibold");
        langEnBtn.classList.add("text-on-surface-variant");
      } else {
        langEnBtn.classList.add("bg-primary", "text-on-primary", "font-semibold");
        langEnBtn.classList.remove("text-on-surface-variant");
        langTeBtn.classList.remove("bg-primary", "text-on-primary", "font-semibold");
        langTeBtn.classList.add("text-on-surface-variant");
      }
    }
    renderCurrentViewContent();
  }

  if (langTeBtn) langTeBtn.addEventListener("click", () => setUiLang("te"));
  if (langEnBtn) langEnBtn.addEventListener("click", () => setUiLang("en"));

  // -------------------------------------------------------
  // 4. READER STATE & DOM ELEMENTS
  // -------------------------------------------------------
  const decreaseBtn = document.getElementById("font-decrease");
  const increaseBtn = document.getElementById("font-increase");
  const fullscreenBtn = document.getElementById("toggle-fullscreen");
  const modeSingleBtn = document.getElementById("mode-single-btn");
  const modeSplitBtn = document.getElementById("mode-split-btn");

  const ribbon = document.getElementById("bookmark-ribbon-wrapper");
  const bookContainer = document.getElementById("book-container");
  const folioSpread = document.getElementById("folio-spread");
  const rightFolio = document.getElementById("right-folio");
  const centerSpineShadow = document.getElementById("center-spine-shadow");
  const centerSpineLine = document.getElementById("center-spine-line");

  const toast = document.getElementById("bookmark-toast");
  const toastMessage = document.getElementById("bookmark-toast-message");
  const ribbonPageLabel = document.getElementById("ribbon-page-label");
  const toolbarText = document.getElementById("toolbar-bookmark-text");
  const toolbarBookmarkStatus = document.getElementById("toolbar-bookmark-status");

  const prevBtn = document.getElementById("prev-page-btn");
  const nextBtn = document.getElementById("next-page-btn");
  const verseJumpInput = document.getElementById("verse-jump");
  const verseJumpBtn = document.getElementById("verse-jump-btn");

  const landingPoemCount = document.getElementById("landing-poem-count");
  const readerTotalCount = document.getElementById("reader-total-count");
  const readerFooterTotal = document.getElementById("reader-footer-total");

  // 3D Curl Elements
  const turningLeaf = document.getElementById("turning-leaf");
  const castShadowOverlay = document.getElementById("cast-shadow-overlay");
  const leafFrontHeading = document.getElementById("leaf-front-heading");
  const leafFrontCategory = document.getElementById("leaf-front-category");
  const leafFrontBody = document.getElementById("leaf-front-body");
  const leafFrontPage = document.getElementById("leaf-front-page");
  const leafFrontMeter = document.getElementById("leaf-front-meter");
  const leafBackHeading = document.getElementById("leaf-back-heading");
  const leafBackCategory = document.getElementById("leaf-back-category");
  const leafBackBody = document.getElementById("leaf-back-body");
  const leafBackPage = document.getElementById("leaf-back-page");
  const leafBackMeter = document.getElementById("leaf-back-meter");

  // Left & Right folio display references
  const leftHeading = document.getElementById("left-verse-heading");
  const leftCategory = document.getElementById("left-verse-category");
  const leftMeter = document.getElementById("left-verse-meter");
  const rightHeading = document.getElementById("right-verse-heading");
  const rightCategory = document.getElementById("right-verse-category");
  const rightMeter = document.getElementById("right-verse-meter");
  const leftPageNum = document.getElementById("left-page-number");
  const rightPageNum = document.getElementById("right-page-number");
  const leftPoem = document.getElementById("left-poem-body");
  const rightPoem = document.getElementById("right-poem-body");

  let poems = [];
  let poemPairs = [];
  let viewMode = "split";
  let currentSpreadIndex = 0;
  let currentSingleIndex = 0;
  let activeFolio = 1;
  let isExtended = true;
  let isFlipping = false;
  let toastTimer = null;
  let swingTimeout = null;
  let currentScale = 1;
  const minScale = 0.85;
  const maxScale = 1.35;
  const scaleStep = 0.1;

  // -------------------------------------------------------
  // 5. TYPOGRAPHY SCALER & FULLSCREEN
  // -------------------------------------------------------
  function getPoemBodies() {
    return document.querySelectorAll(".poem-body");
  }

  function applyScale() {
    const isSmallScreen = window.innerWidth < 640;
    const baseSize = isSmallScreen ? 1.125 : 1.375;
    const baseLine = isSmallScreen ? 2.0 : 2.3;
    getPoemBodies().forEach((el) => {
      el.style.fontSize = (currentScale * baseSize).toFixed(3) + "rem";
      el.style.lineHeight = (currentScale * baseLine).toFixed(3) + "rem";
    });
  }

  if (decreaseBtn && increaseBtn) {
    decreaseBtn.addEventListener("click", () => {
      if (currentScale > minScale) {
        currentScale = Math.max(minScale, Number((currentScale - scaleStep).toFixed(2)));
        applyScale();
      }
    });
    increaseBtn.addEventListener("click", () => {
      if (currentScale < maxScale) {
        currentScale = Math.min(maxScale, Number((currentScale + scaleStep).toFixed(2)));
        applyScale();
      }
    });
  }

  window.addEventListener("resize", applyScale);

  function syncFullscreenUi(isFs) {
    document.body.classList.toggle("is-fullscreen", isFs);
    if (!fullscreenBtn) return;
    const icon = fullscreenBtn.querySelector(".material-symbols-outlined");
    const label = fullscreenBtn.querySelector("span:last-child");
    if (icon) icon.textContent = isFs ? "fullscreen_exit" : "fullscreen";
    if (label) label.textContent = isFs ? (uiLang === "te" ? "సాధారణ వ్యూ" : "Exit") : (uiLang === "te" ? "పూర్తి స్క్రీన్" : "Fullscreen");
  }

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener("click", () => {
      const currentlyFs = Boolean(document.fullscreenElement) || document.body.classList.contains("is-fullscreen");
      if (!currentlyFs) {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().then(() => {
            syncFullscreenUi(true);
          }).catch(() => {
            syncFullscreenUi(true);
          });
        } else {
          syncFullscreenUi(true);
        }
      } else {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
        syncFullscreenUi(false);
      }
    });
  }

  document.addEventListener("fullscreenchange", () => {
    syncFullscreenUi(Boolean(document.fullscreenElement));
  });

  // -------------------------------------------------------
  // 6. VIEW MODE SWITCHER (Single vs Two-Page Split)
  // -------------------------------------------------------
  function setViewMode(mode) {
    viewMode = mode;
    if (modeSingleBtn && modeSplitBtn) {
      if (mode === "single") {
        modeSingleBtn.classList.add("bg-primary", "text-on-primary", "shadow-[0_2px_8px_rgba(93,0,18,0.25)]");
        modeSingleBtn.classList.remove("text-on-surface-variant");
        modeSplitBtn.classList.remove("bg-primary", "text-on-primary", "shadow-[0_2px_8px_rgba(93,0,18,0.25)]");
        modeSplitBtn.classList.add("text-on-surface-variant");
      } else {
        modeSplitBtn.classList.add("bg-primary", "text-on-primary", "shadow-[0_2px_8px_rgba(93,0,18,0.25)]");
        modeSplitBtn.classList.remove("text-on-surface-variant");
        modeSingleBtn.classList.remove("bg-primary", "text-on-primary", "shadow-[0_2px_8px_rgba(93,0,18,0.25)]");
        modeSingleBtn.classList.add("text-on-surface-variant");
      }
    }

    if (bookContainer && folioSpread && rightFolio && centerSpineShadow && centerSpineLine) {
      if (mode === "single") {
        bookContainer.classList.remove("max-w-[1240px]");
        bookContainer.classList.add("max-w-2xl");
        folioSpread.classList.remove("md:grid-cols-2");
        folioSpread.classList.add("grid-cols-1");
        rightFolio.classList.add("hidden");
        centerSpineShadow.classList.add("hidden");
        centerSpineLine.classList.add("hidden");
        currentSingleIndex = Math.min(currentSpreadIndex * 2, Math.max(0, poems.length - 1));
      } else {
        bookContainer.classList.add("max-w-[1240px]");
        bookContainer.classList.remove("max-w-2xl");
        folioSpread.classList.add("md:grid-cols-2");
        folioSpread.classList.remove("grid-cols-1");
        rightFolio.classList.remove("hidden");
        centerSpineShadow.classList.remove("hidden");
        centerSpineLine.classList.remove("hidden");
        currentSpreadIndex = Math.floor(currentSingleIndex / 2);
      }
    }

    renderCurrentViewContent();
    if (ribbon && bookContainer) {
      updateBookmarkVisuals(viewMode === "single" ? 1 : activeFolio, true);
    }
  }

  if (modeSingleBtn) modeSingleBtn.addEventListener("click", () => setViewMode("single"));
  if (modeSplitBtn) modeSplitBtn.addEventListener("click", () => setViewMode("split"));

  // -------------------------------------------------------
  // 7. HELPERS & RENDERING
  // -------------------------------------------------------
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function padTwo(num) {
    return String(num).padStart(2, "0");
  }

  function formatPoemHtml(lines) {
    if (!lines || lines.length === 0) return "";
    return lines
      .map((line, i) => {
        const isLast = lines.length > 1 && i === lines.length - 1;
        return `<p class="py-1 ${isLast ? "text-primary font-semibold" : ""}">${escapeHtml(line)}</p>`;
      })
      .join("");
  }

  function buildPoemPairs(list) {
    const pairs = [];
    for (let i = 0; i < list.length; i += 2) {
      const leftItem = list[i];
      const rightItem = list[i + 1] || null;
      pairs.push({
        left: leftItem,
        right: rightItem || {
          isEndPlaceholder: true,
          verse: padTwo(i + 2),
          page: padTwo(i + 2),
          title: uiLang === "te" ? "గ్రంథ సమాప్తి" : "End of Collection",
          category: uiLang === "te" ? "పద్య మంజరి" : "Padya Manjari",
          meter: "",
          lines: [
            uiLang === "te"
              ? "ఈ సంకలనంలోని ప్రస్తుత పద్యాలు ఇంతటితో సమాప్తం."
              : "You have reached the end of the current collection."
          ]
        }
      });
    }
    return pairs;
  }

  function renderEmptyBookState() {
    const configured = typeof window.isFirebaseConfigured === "function" && window.isFirebaseConfigured();
    const emptyTitle = uiLang === "te" ? "పద్య సంకలనం" : "Poetry Collection";
    const emptyMsg = !configured
      ? (uiLang === "te"
          ? "ఫైర్‌బేస్ కాన్ఫిగరేషన్ పూర్తి చేసిన తర్వాత ఇక్కడ పద్యాలు కనిపిస్తాయి."
          : "Configure Firebase in js/firebase-config.js to display poems here.")
      : (uiLang === "te"
          ? "ప్రస్తుతం పద్యాలు ఏవీ చేర్చబడలేదు. అడ్మిన్ పోర్టల్ ద్వారా కొత్త పద్యాలను జోడించండి."
          : "No poems have been added yet. Add poems through the Admin Portal.");

    if (leftHeading) leftHeading.textContent = emptyTitle;
    if (leftCategory) leftCategory.textContent = "Padya Manjari";
    if (leftPageNum) leftPageNum.textContent = uiLang === "te" ? "పుట 00" : "Page 00";
    if (leftMeter) leftMeter.textContent = "";
    if (leftPoem) {
      leftPoem.innerHTML = `<p class="py-2 text-on-surface-variant text-base leading-relaxed">${escapeHtml(emptyMsg)}</p>`;
    }

    if (rightHeading) rightHeading.textContent = uiLang === "te" ? "స్మారక సంపుటి" : "Memorial Edition";
    if (rightCategory) rightCategory.textContent = "Padya Manjari";
    if (rightPageNum) rightPageNum.textContent = uiLang === "te" ? "పుట 00" : "Page 00";
    if (rightMeter) rightMeter.textContent = "";
    if (rightPoem) {
      rightPoem.innerHTML = `<p class="py-2 text-on-surface-variant text-base leading-relaxed">${
        uiLang === "te"
          ? "తెలుగు మరియు ఇతర భాషల పద్యాలు త్వరలో ఇక్కడ ప్రచురించబడతాయి."
          : "Poems in any language published from the Admin Portal will appear here."
      }</p>`;
    }
    if (verseJumpInput) verseJumpInput.value = "00";
  }

  function renderSpread(index) {
    if (poems.length === 0 || !poemPairs[index]) {
      renderEmptyBookState();
      return;
    }
    const pair = poemPairs[index];
    const leftTitle = pair.left.title || `${uiLang === "te" ? "పద్యం" : "Poem"} ${pair.left.verse}`;
    const rightTitle = pair.right.title || `${uiLang === "te" ? "పద్యం" : "Poem"} ${pair.right.verse}`;

    if (leftHeading) leftHeading.textContent = leftTitle;
    if (leftCategory) leftCategory.textContent = pair.left.category || pair.left.language || "పద్య మంజరి";
    if (leftMeter) leftMeter.textContent = pair.left.meter || pair.left.language || "";
    if (leftPageNum) leftPageNum.textContent = `${uiLang === "te" ? "పుట" : "Page"} ${pair.left.page}`;

    if (rightHeading) rightHeading.textContent = rightTitle;
    if (rightCategory) rightCategory.textContent = pair.right.category || pair.right.language || "పద్య మంజరి";
    if (rightMeter) rightMeter.textContent = pair.right.meter || pair.right.language || "";
    if (rightPageNum) rightPageNum.textContent = `${uiLang === "te" ? "పుట" : "Page"} ${pair.right.page}`;

    if (verseJumpInput) verseJumpInput.value = pair.left.verse;

    if (leftPoem) leftPoem.innerHTML = formatPoemHtml(pair.left.lines);
    if (rightPoem) {
      rightPoem.innerHTML = pair.right.isEndPlaceholder
        ? `<p class="py-2 text-on-surface-variant text-base italic">${escapeHtml(pair.right.lines[0])}</p>`
        : formatPoemHtml(pair.right.lines);
    }
    applyScale();
  }

  function renderSingle(index) {
    if (poems.length === 0 || !poems[index]) {
      renderEmptyBookState();
      return;
    }
    const item = poems[index];
    const title = item.title || `${uiLang === "te" ? "పద్యం" : "Poem"} ${item.verse}`;
    if (leftHeading) leftHeading.textContent = title;
    if (leftCategory) leftCategory.textContent = item.category || item.language || "పద్య మంజరి";
    if (leftMeter) leftMeter.textContent = item.meter || item.language || "";
    if (leftPageNum) leftPageNum.textContent = `${uiLang === "te" ? "పుట" : "Page"} ${item.page}`;
    if (verseJumpInput) verseJumpInput.value = item.verse;
    if (leftPoem) leftPoem.innerHTML = formatPoemHtml(item.lines);
    applyScale();
  }

  function renderCurrentViewContent() {
    if (viewMode === "single") {
      renderSingle(currentSingleIndex);
    } else {
      renderSpread(currentSpreadIndex);
    }
  }

  function updateCounts() {
    const count = poems.length;
    if (landingPoemCount) {
      landingPoemCount.textContent =
        count > 0
          ? `శతాబ్దాల పద్య సంప్రదాయం • ${count} పద్యాలు`
          : "శతాబ్దాల పద్య సంప్రదాయం • పద్య మంజరి";
    }
    if (readerTotalCount) {
      readerTotalCount.textContent = `/ ${padTwo(count)}`;
    }
    if (readerFooterTotal) {
      readerFooterTotal.textContent = `మొత్తం పద్యములు: ${count}`;
    }
  }

  // -------------------------------------------------------
  // 8. TOAST, BOOKMARK RIBBON & SWING PHYSICS (Exact Stitch)
  // -------------------------------------------------------
  function showToast(message) {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = message;
    toast.classList.remove("translate-y-20", "opacity-0", "pointer-events-none");
    toast.classList.add("translate-y-0", "opacity-100");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("translate-y-0", "opacity-100");
      toast.classList.add("translate-y-20", "opacity-0", "pointer-events-none");
    }, 3000);
  }

  function getActivePageText(folioNumber) {
    if (poems.length === 0) return uiLang === "te" ? "పుట 00" : "Page 00";
    if (viewMode === "single") {
      const item = poems[currentSingleIndex] || poems[0];
      return `${uiLang === "te" ? "పుట" : "Page"} ${item.page}`;
    }
    const pair = poemPairs[currentSpreadIndex];
    if (!pair) return uiLang === "te" ? "పుట 01" : "Page 01";
    return folioNumber === 1
      ? `${uiLang === "te" ? "పుట" : "Page"} ${pair.left.page}`
      : `${uiLang === "te" ? "పుట" : "Page"} ${pair.right.page}`;
  }

  function updateBookmarkVisuals(folioNumber, extended = true) {
    activeFolio = viewMode === "single" ? 1 : folioNumber;
    isExtended = extended;
    const pageText = getActivePageText(activeFolio);

    if (ribbonPageLabel) {
      ribbonPageLabel.textContent = isExtended ? pageText : "గుర్తుంచు";
    }
    if (toolbarText) {
      toolbarText.textContent = `${pageText} గుర్తుంచబడింది`;
    }

    if (bookContainer && ribbon) {
      ribbon.style.transition = "left 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.4s ease";
      if (viewMode === "single") {
        ribbon.style.left = "22%";
      } else {
        ribbon.style.left = activeFolio === 1 ? "28%" : "72%";
      }
      ribbon.style.top = isExtended ? "0px" : "-45px";
    }
  }

  function triggerRibbonSwing(direction = "next") {
    if (!ribbon) return;
    ribbon.classList.remove("swing-next", "swing-prev");
    ribbon.classList.add("animating-swing");
    void ribbon.offsetWidth;

    if (direction === "next") {
      ribbon.classList.add("swing-next");
    } else {
      ribbon.classList.add("swing-prev");
    }

    clearTimeout(swingTimeout);
    swingTimeout = setTimeout(() => {
      ribbon.classList.remove("swing-next", "swing-prev", "animating-swing");
    }, 1350);
  }

  // -------------------------------------------------------
  // 9. 3D PAGE CURL LEAF TURN ANIMATION (Exact Stitch)
  // -------------------------------------------------------
  function execute3DPageCurl(direction = "next", targetSpreadOverride = null) {
    if (isFlipping || poems.length === 0) return;

    if (viewMode === "single") {
      if (poems.length <= 1) return;
      triggerRibbonSwing(direction);
      currentSingleIndex =
        targetSpreadOverride !== null
          ? targetSpreadOverride
          : direction === "next"
            ? (currentSingleIndex < poems.length - 1 ? currentSingleIndex + 1 : 0)
            : (currentSingleIndex > 0 ? currentSingleIndex - 1 : poems.length - 1);
      renderSingle(currentSingleIndex);
      updateBookmarkVisuals(1, true);
      showToast(`పుట ${poems[currentSingleIndex].page} కి మారినది`);
      return;
    }

    if (poemPairs.length <= 1) {
      triggerRibbonSwing(direction);
      return;
    }

    isFlipping = true;

    const nextIndex =
      targetSpreadOverride !== null
        ? targetSpreadOverride
        : direction === "next"
          ? (currentSpreadIndex < poemPairs.length - 1 ? currentSpreadIndex + 1 : 0)
          : (currentSpreadIndex > 0 ? currentSpreadIndex - 1 : poemPairs.length - 1);

    const currentPair = poemPairs[currentSpreadIndex];
    const targetPair = poemPairs[nextIndex];

    triggerRibbonSwing(direction);

    const isMobile = window.innerWidth < 768;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (isMobile || prefersReduced || !turningLeaf) {
      currentSpreadIndex = nextIndex;
      renderSpread(currentSpreadIndex);
      updateBookmarkVisuals(activeFolio, true);
      isFlipping = false;
      showToast(`పుట ${poemPairs[currentSpreadIndex].left.page}-${poemPairs[currentSpreadIndex].right.page} కి మారినది`);
      return;
    }

    turningLeaf.classList.remove("turning-leaf-next", "turning-leaf-prev", "active");
    if (castShadowOverlay) {
      castShadowOverlay.classList.remove("cast-left", "cast-right", "animate-cast-shadow-next", "animate-cast-shadow-prev");
    }

    if (direction === "next") {
      turningLeaf.classList.add("turning-leaf-next");

      leafFrontHeading.textContent = currentPair.right.title || `పద్యం ${currentPair.right.verse}`;
      if (leafFrontCategory) leafFrontCategory.textContent = currentPair.right.category || currentPair.right.language || "పద్య మంజరి";
      if (leafFrontMeter) leafFrontMeter.textContent = currentPair.right.meter || currentPair.right.language || "";
      leafFrontBody.innerHTML = formatPoemHtml(currentPair.right.lines);
      leafFrontPage.textContent = `పుట ${currentPair.right.page}`;

      leafBackHeading.textContent = targetPair.left.title || `పద్యం ${targetPair.left.verse}`;
      if (leafBackCategory) leafBackCategory.textContent = targetPair.left.category || targetPair.left.language || "పద్య మంజరి";
      if (leafBackMeter) leafBackMeter.textContent = targetPair.left.meter || targetPair.left.language || "";
      leafBackBody.innerHTML = formatPoemHtml(targetPair.left.lines);
      leafBackPage.textContent = `పుట ${targetPair.left.page}`;

      rightHeading.textContent = targetPair.right.title || `పద్యం ${targetPair.right.verse}`;
      if (rightCategory) rightCategory.textContent = targetPair.right.category || targetPair.right.language || "పద్య మంజరి";
      if (rightMeter) rightMeter.textContent = targetPair.right.meter || targetPair.right.language || "";
      rightPageNum.textContent = `పుట ${targetPair.right.page}`;
      rightPoem.innerHTML = targetPair.right.isEndPlaceholder
        ? `<p class="py-2 text-on-surface-variant text-base italic">${escapeHtml(targetPair.right.lines[0])}</p>`
        : formatPoemHtml(targetPair.right.lines);

      if (castShadowOverlay) {
        castShadowOverlay.classList.add("cast-left", "animate-cast-shadow-next");
      }
    } else {
      turningLeaf.classList.add("turning-leaf-prev");

      leafFrontHeading.textContent = currentPair.left.title || `పద్యం ${currentPair.left.verse}`;
      if (leafFrontCategory) leafFrontCategory.textContent = currentPair.left.category || currentPair.left.language || "పద్య మంజరి";
      if (leafFrontMeter) leafFrontMeter.textContent = currentPair.left.meter || currentPair.left.language || "";
      leafFrontBody.innerHTML = formatPoemHtml(currentPair.left.lines);
      leafFrontPage.textContent = `పుట ${currentPair.left.page}`;

      leafBackHeading.textContent = targetPair.right.title || `పద్యం ${targetPair.right.verse}`;
      if (leafBackCategory) leafBackCategory.textContent = targetPair.right.category || targetPair.right.language || "పద్య మంజరి";
      if (leafBackMeter) leafBackMeter.textContent = targetPair.right.meter || targetPair.right.language || "";
      leafBackBody.innerHTML = formatPoemHtml(targetPair.right.lines);
      leafBackPage.textContent = `పుట ${targetPair.right.page}`;

      leftHeading.textContent = targetPair.left.title || `పద్యం ${targetPair.left.verse}`;
      if (leftCategory) leftCategory.textContent = targetPair.left.category || targetPair.left.language || "పద్య మంజరి";
      if (leftMeter) leftMeter.textContent = targetPair.left.meter || targetPair.left.language || "";
      leftPageNum.textContent = `పుట ${targetPair.left.page}`;
      leftPoem.innerHTML = formatPoemHtml(targetPair.left.lines);

      if (castShadowOverlay) {
        castShadowOverlay.classList.add("cast-right", "animate-cast-shadow-prev");
      }
    }

    applyScale();
    void turningLeaf.offsetWidth;
    turningLeaf.classList.add("active");

    setTimeout(() => {
      currentSpreadIndex = nextIndex;
      renderSpread(currentSpreadIndex);
      updateBookmarkVisuals(activeFolio, true);

      turningLeaf.classList.remove("active", "turning-leaf-next", "turning-leaf-prev");
      if (castShadowOverlay) {
        castShadowOverlay.classList.remove("cast-left", "cast-right", "animate-cast-shadow-next", "animate-cast-shadow-prev");
      }
      isFlipping = false;
      showToast(`పుట ${poemPairs[currentSpreadIndex].left.page}-${poemPairs[currentSpreadIndex].right.page} కి మారినది`);
    }, 890);
  }

  function goToNextPage() {
    execute3DPageCurl("next");
  }

  function goToPrevPage() {
    execute3DPageCurl("prev");
  }

  function jumpToVerse() {
    if (!verseJumpInput || poems.length === 0) return;
    const raw = parseInt(verseJumpInput.value, 10);
    if (Number.isNaN(raw)) return;
    const clampedIndex = Math.max(0, Math.min(poems.length - 1, raw - 1));
    if (viewMode === "single") {
      const dir = clampedIndex >= currentSingleIndex ? "next" : "prev";
      execute3DPageCurl(dir, clampedIndex);
    } else {
      const targetSpread = Math.floor(clampedIndex / 2);
      const dir = targetSpread >= currentSpreadIndex ? "next" : "prev";
      execute3DPageCurl(dir, targetSpread);
    }
  }

  if (nextBtn) nextBtn.addEventListener("click", goToNextPage);
  if (prevBtn) prevBtn.addEventListener("click", goToPrevPage);
  if (verseJumpBtn) verseJumpBtn.addEventListener("click", jumpToVerse);
  if (verseJumpInput) {
    verseJumpInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") jumpToVerse();
    });
  }

  // -------------------------------------------------------
  // 10. RIBBON DRAG & CLICK INTERACTION (Exact Stitch)
  // -------------------------------------------------------
  let isDragging = false;
  let startX = 0;
  let initialLeftPx = 0;

  if (ribbon && bookContainer) {
    updateBookmarkVisuals(1, true);

    ribbon.addEventListener("mousedown", startDrag);
    ribbon.addEventListener("touchstart", startDrag, { passive: true });

    function startDrag(e) {
      isDragging = true;
      ribbon.classList.remove("swing-next", "swing-prev", "animating-swing");
      ribbon.style.transition = "none";
      const clientX = e.type === "touchstart" ? e.touches[0].clientX : e.clientX;
      startX = clientX;
      const rect = ribbon.getBoundingClientRect();
      const containerRect = bookContainer.getBoundingClientRect();
      initialLeftPx = rect.left - containerRect.left;

      window.addEventListener("mousemove", onDrag);
      window.addEventListener("touchmove", onDrag, { passive: false });
      window.addEventListener("mouseup", endDrag);
      window.addEventListener("touchend", endDrag);
    }

    function onDrag(e) {
      if (!isDragging) return;
      const clientX = e.type === "touchmove" ? e.touches[0].clientX : e.clientX;
      const deltaX = clientX - startX;
      const containerRect = bookContainer.getBoundingClientRect();
      let newLeft = initialLeftPx + deltaX;
      newLeft = Math.max(10, Math.min(containerRect.width - 60, newLeft));
      ribbon.style.left = newLeft + "px";
    }

    function endDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      window.removeEventListener("mousemove", onDrag);
      window.removeEventListener("touchmove", onDrag);
      window.removeEventListener("mouseup", endDrag);
      window.removeEventListener("touchend", endDrag);

      const clientX =
        e.type === "touchend"
          ? e.changedTouches[0]
            ? e.changedTouches[0].clientX
            : startX
          : e.clientX;
      const containerRect = bookContainer.getBoundingClientRect();
      const midpoint = containerRect.left + containerRect.width / 2;

      if (Math.abs(clientX - startX) > 15) {
        const targetFolio = viewMode === "single" ? 1 : clientX < midpoint ? 1 : 2;
        const swingDir = clientX > startX ? "next" : "prev";
        updateBookmarkVisuals(targetFolio, true);
        triggerRibbonSwing(swingDir);
        showToast(`${getActivePageText(targetFolio)} విజయవంతంగా గుర్తుంచబడింది`);
      } else {
        toggleBookmarkClick();
      }
    }

    function toggleBookmarkClick() {
      const nextFolio = viewMode === "single" ? 1 : activeFolio === 1 ? 2 : 1;
      const swingDir = nextFolio === 2 ? "next" : "prev";
      updateBookmarkVisuals(nextFolio, true);
      triggerRibbonSwing(swingDir);
      showToast(`${getActivePageText(nextFolio)} విజయవంతంగా గుర్తుంచబడింది`);
    }
  }

  if (toolbarBookmarkStatus) {
    toolbarBookmarkStatus.addEventListener("click", () => {
      const nextFolio = viewMode === "single" ? 1 : activeFolio === 1 ? 2 : 1;
      const swingDir = nextFolio === 2 ? "next" : "prev";
      updateBookmarkVisuals(nextFolio, true);
      triggerRibbonSwing(swingDir);
      showToast(`${getActivePageText(nextFolio)} వద్దకు రిబ్బన్ మార్చబడింది`);
    });
  }

  // -------------------------------------------------------
  // 11. FIREBASE FIRESTORE REAL-TIME SUBSCRIPTION
  // -------------------------------------------------------
  function initFirestorePoems() {
    const configured = typeof window.isFirebaseConfigured === "function" && window.isFirebaseConfigured();
    if (!configured || typeof window.firebase === "undefined") {
      updateCounts();
      renderCurrentViewContent();
      return;
    }

    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(window.PADYA_FIREBASE_CONFIG);
      }
      const db = firebase.firestore();
      db.collection("poems")
        .orderBy("order", "asc")
        .onSnapshot(
          (snapshot) => {
            poems = snapshot.docs.map((docSnap, idx) => {
              const data = docSnap.data();
              const rawContent = typeof data.content === "string" ? data.content : "";
              const lines = rawContent
                .split(/\r?\n/)
                .map((l) => l.trimEnd())
                .filter((l) => l.length > 0);

              const num = padTwo(idx + 1);
              return {
                id: docSnap.id,
                verse: num,
                page: num,
                title: data.title || `పద్యం ${num}`,
                category: data.category || "",
                meter: data.meter || "",
                language: data.language || "",
                lines: lines.length > 0 ? lines : [""]
              };
            });

            poemPairs = buildPoemPairs(poems);
            if (currentSpreadIndex >= poemPairs.length) {
              currentSpreadIndex = Math.max(0, poemPairs.length - 1);
            }
            if (currentSingleIndex >= poems.length) {
              currentSingleIndex = Math.max(0, poems.length - 1);
            }

            updateCounts();
            renderCurrentViewContent();
            if (ribbon && bookContainer) {
              updateBookmarkVisuals(activeFolio, true);
            }
          },
          (error) => {
            console.error("Firestore read error:", error);
            updateCounts();
            renderCurrentViewContent();
          }
        );
    } catch (err) {
      console.error("Firebase init error:", err);
      updateCounts();
      renderCurrentViewContent();
    }
  }

  initFirestorePoems();
})();

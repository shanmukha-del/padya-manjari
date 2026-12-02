(function () {
  const configBanner = document.getElementById("config-warning-banner");
  const authSection = document.getElementById("auth-section");
  const dashboardSection = document.getElementById("dashboard-section");
  const loginForm = document.getElementById("login-form");
  const loginEmail = document.getElementById("login-email");
  const loginPassword = document.getElementById("login-password");
  const loginError = document.getElementById("login-error");
  const loginSubmitBtn = document.getElementById("login-submit-btn");
  const logoutBtn = document.getElementById("logout-btn");
  const adminEmailBadge = document.getElementById("admin-email-badge");

  // Poem Editor Elements
  const poemForm = document.getElementById("poem-form");
  const formHeading = document.getElementById("form-heading");
  const editingIdInput = document.getElementById("editing-poem-id");
  const titleInput = document.getElementById("poem-title");
  const languageSelect = document.getElementById("poem-language");
  const customLanguageWrap = document.getElementById("custom-language-wrap");
  const customLanguageInput = document.getElementById("poem-custom-language");
  const categoryInput = document.getElementById("poem-category");
  const meterInput = document.getElementById("poem-meter");
  const orderInput = document.getElementById("poem-order");
  const contentInput = document.getElementById("poem-content");
  const savePoemBtn = document.getElementById("save-poem-btn");
  const cancelEditBtn = document.getElementById("cancel-edit-btn");

  // Live Preview Elements
  const previewHeading = document.getElementById("preview-heading");
  const previewCategory = document.getElementById("preview-category");
  const previewBody = document.getElementById("preview-body");
  const previewMeter = document.getElementById("preview-meter");

  // List & Search Elements
  const poemsListEl = document.getElementById("poems-list");
  const poemsCountBadge = document.getElementById("poems-count-badge");
  const searchInput = document.getElementById("search-poems");
  const filterLanguage = document.getElementById("filter-language");

  // Delete Modal Elements
  const deleteModal = document.getElementById("delete-modal");
  const deleteModalTitle = document.getElementById("delete-modal-title");
  const confirmDeleteBtn = document.getElementById("confirm-delete-btn");
  const cancelDeleteBtn = document.getElementById("cancel-delete-btn");

  // Toast
  const toast = document.getElementById("admin-toast");
  const toastMessage = document.getElementById("admin-toast-message");

  let auth = null;
  let db = null;
  let unsubscribePoems = null;
  let allPoems = [];
  let pendingDeleteId = null;
  let toastTimer = null;

  function showToast(msg, isError = false) {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = msg;
    toast.classList.remove("bg-primary", "bg-error", "translate-y-20", "opacity-0", "pointer-events-none");
    toast.classList.add(isError ? "bg-error" : "bg-primary", "translate-y-0", "opacity-100");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("translate-y-0", "opacity-100");
      toast.classList.add("translate-y-20", "opacity-0", "pointer-events-none");
    }, 3200);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getSelectedLanguage() {
    if (!languageSelect) return "Telugu";
    if (languageSelect.value === "Other") {
      return (customLanguageInput && customLanguageInput.value.trim()) || "Other";
    }
    return languageSelect.value;
  }

  if (languageSelect) {
    languageSelect.addEventListener("change", () => {
      if (customLanguageWrap) {
        if (languageSelect.value === "Other") {
          customLanguageWrap.classList.remove("hidden");
        } else {
          customLanguageWrap.classList.add("hidden");
        }
      }
      updateLivePreview();
    });
  }

  function updateLivePreview() {
    const title = (titleInput && titleInput.value.trim()) || "Poem Title";
    const category = (categoryInput && categoryInput.value.trim()) || getSelectedLanguage();
    const meter = (meterInput && meterInput.value.trim()) || getSelectedLanguage();
    const raw = (contentInput && contentInput.value) || "";
    const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);

    if (previewHeading) previewHeading.textContent = title;
    if (previewCategory) previewCategory.textContent = category;
    if (previewMeter) previewMeter.textContent = meter;
    if (previewBody) {
      if (lines.length === 0) {
        previewBody.innerHTML = `<p class="text-on-surface-variant text-sm italic">Your poem lines will appear here as you type...</p>`;
      } else {
        previewBody.innerHTML = lines
          .map((line, idx) => {
            const isLast = lines.length > 1 && idx === lines.length - 1;
            return `<p class="py-0.5 ${isLast ? "text-primary font-semibold" : ""}">${escapeHtml(line)}</p>`;
          })
          .join("");
      }
    }
  }

  [titleInput, customLanguageInput, categoryInput, meterInput, contentInput].forEach((el) => {
    if (el) el.addEventListener("input", updateLivePreview);
  });

  function resetForm() {
    if (editingIdInput) editingIdInput.value = "";
    if (titleInput) titleInput.value = "";
    if (categoryInput) categoryInput.value = "";
    if (meterInput) meterInput.value = "";
    if (contentInput) contentInput.value = "";
    if (orderInput) orderInput.value = String(allPoems.length + 1);
    if (languageSelect) languageSelect.value = "Telugu";
    if (customLanguageWrap) customLanguageWrap.classList.add("hidden");
    if (customLanguageInput) customLanguageInput.value = "";
    if (formHeading) formHeading.textContent = "Add New Poem";
    if (savePoemBtn) savePoemBtn.textContent = "Publish Poem";
    if (cancelEditBtn) cancelEditBtn.classList.add("hidden");
    updateLivePreview();
  }

  if (cancelEditBtn) {
    cancelEditBtn.addEventListener("click", resetForm);
  }

  function startEditPoem(poem) {
    if (editingIdInput) editingIdInput.value = poem.id;
    if (titleInput) titleInput.value = poem.title || "";
    if (categoryInput) categoryInput.value = poem.category || "";
    if (meterInput) meterInput.value = poem.meter || "";
    if (orderInput) orderInput.value = String(poem.order ?? 1);
    if (contentInput) contentInput.value = poem.content || "";

    const knownLanguages = ["Telugu", "English", "Hindi", "Sanskrit", "Tamil", "Kannada"];
    if (languageSelect) {
      if (knownLanguages.includes(poem.language)) {
        languageSelect.value = poem.language;
        if (customLanguageWrap) customLanguageWrap.classList.add("hidden");
      } else if (poem.language) {
        languageSelect.value = "Other";
        if (customLanguageWrap) customLanguageWrap.classList.remove("hidden");
        if (customLanguageInput) customLanguageInput.value = poem.language;
      }
    }

    if (formHeading) formHeading.textContent = "Update Poem";
    if (savePoemBtn) savePoemBtn.textContent = "Save Changes";
    if (cancelEditBtn) cancelEditBtn.classList.remove("hidden");
    updateLivePreview();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openDeleteModal(poem) {
    pendingDeleteId = poem.id;
    if (deleteModalTitle) {
      deleteModalTitle.textContent = poem.title || "this poem";
    }
    if (deleteModal) {
      deleteModal.classList.remove("hidden");
      deleteModal.classList.add("flex");
    }
  }

  function closeDeleteModal() {
    pendingDeleteId = null;
    if (deleteModal) {
      deleteModal.classList.add("hidden");
      deleteModal.classList.remove("flex");
    }
  }

  if (cancelDeleteBtn) cancelDeleteBtn.addEventListener("click", closeDeleteModal);
  if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener("click", async () => {
      if (!pendingDeleteId || !db) return;
      const targetId = pendingDeleteId;
      confirmDeleteBtn.disabled = true;
      try {
        await db.collection("poems").doc(targetId).delete();
        if (editingIdInput && editingIdInput.value === targetId) {
          resetForm();
        }
        closeDeleteModal();
        showToast("Poem deleted successfully.");
      } catch (err) {
        console.error(err);
        showToast("Failed to delete poem: " + err.message, true);
      } finally {
        confirmDeleteBtn.disabled = false;
      }
    });
  }

  function renderPoemsList() {
    if (!poemsListEl) return;
    const term = ((searchInput && searchInput.value) || "").trim().toLowerCase();
    const langFilter = (filterLanguage && filterLanguage.value) || "ALL";

    const filtered = allPoems.filter((p) => {
      const matchesLang = langFilter === "ALL" || (p.language || "").toLowerCase() === langFilter.toLowerCase();
      const matchesTerm =
        !term ||
        (p.title || "").toLowerCase().includes(term) ||
        (p.content || "").toLowerCase().includes(term) ||
        (p.category || "").toLowerCase().includes(term) ||
        (p.language || "").toLowerCase().includes(term);
      return matchesLang && matchesTerm;
    });

    if (poemsCountBadge) {
      poemsCountBadge.textContent = `${allPoems.length} ${allPoems.length === 1 ? "Poem" : "Poems"}`;
    }

    if (filtered.length === 0) {
      poemsListEl.innerHTML = `
        <div class="rounded-xl bg-surface-container-low p-8 text-center border border-outline-variant/40">
          <p class="font-headline-sm text-headline-sm text-primary mb-1">No poems found</p>
          <p class="font-body-sm text-body-sm text-on-surface-variant">
            ${allPoems.length === 0 ? "Use the form to publish your first poem in any language." : "Try clearing your search or language filter."}
          </p>
        </div>
      `;
      return;
    }

    poemsListEl.innerHTML = "";
    filtered.forEach((poem, index) => {
      const card = document.createElement("div");
      card.className = "rounded-xl bg-surface-container-lowest p-5 border border-outline-variant/50 shadow-sm hover:shadow-md transition-shadow";

      const lines = (poem.content || "").split(/\r?\n/).filter((l) => l.trim().length > 0);
      const previewLines = lines.slice(0, 4).map((l) => `<p class="leading-relaxed">${escapeHtml(l)}</p>`).join("");
      const moreCount = lines.length > 4 ? `<p class="text-xs text-on-surface-variant mt-1">+ ${lines.length - 4} more lines</p>` : "";

      card.innerHTML = `
        <div class="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-surface-container text-primary font-label-caps text-[11px] font-semibold">
                #${escapeHtml(String(poem.order ?? index + 1).padStart(2, "0"))}
              </span>
              <span class="px-2.5 py-0.5 rounded-full bg-secondary-fixed/50 text-on-secondary-fixed font-label-caps text-[11px] font-semibold">
                ${escapeHtml(poem.language || "Unspecified")}
              </span>
              ${poem.category ? `<span class="text-xs text-secondary font-medium">${escapeHtml(poem.category)}</span>` : ""}
              ${poem.meter ? `<span class="text-xs text-on-surface-variant">• ${escapeHtml(poem.meter)}</span>` : ""}
            </div>
            <h3 class="font-headline-sm text-headline-sm text-on-surface mt-2">${escapeHtml(poem.title || "Untitled")}</h3>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" class="edit-btn px-3 py-1.5 rounded bg-surface-container hover:bg-surface-container-high text-primary font-label-sm text-label-sm flex items-center gap-1 transition-colors cursor-pointer">
              <span class="material-symbols-outlined text-[16px]">edit</span>
              <span>Edit</span>
            </button>
            <button type="button" class="delete-btn px-3 py-1.5 rounded bg-error-container hover:bg-error hover:text-on-error text-on-error-container font-label-sm text-label-sm flex items-center gap-1 transition-colors cursor-pointer">
              <span class="material-symbols-outlined text-[16px]">delete</span>
              <span>Delete</span>
            </button>
          </div>
        </div>
        <div class="font-body-sm text-body-sm text-on-surface-variant bg-surface-container-low/70 rounded-lg p-3.5 border border-outline-variant/30">
          ${previewLines}
          ${moreCount}
        </div>
      `;

      card.querySelector(".edit-btn").addEventListener("click", () => startEditPoem(poem));
      card.querySelector(".delete-btn").addEventListener("click", () => openDeleteModal(poem));
      poemsListEl.appendChild(card);
    });
  }

  if (searchInput) searchInput.addEventListener("input", renderPoemsList);
  if (filterLanguage) filterLanguage.addEventListener("change", renderPoemsList);

  if (poemForm) {
    poemForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!db) return;

      const title = titleInput.value.trim();
      const content = contentInput.value.trim();
      const language = getSelectedLanguage();
      const category = categoryInput.value.trim();
      const meter = meterInput.value.trim();
      const order = parseInt(orderInput.value, 10) || allPoems.length + 1;
      const editingId = editingIdInput.value.trim();

      if (!title || !content) {
        showToast("Please enter both a poem title and the poem text.", true);
        return;
      }

      savePoemBtn.disabled = true;
      try {
        if (editingId) {
          await db.collection("poems").doc(editingId).update({
            title,
            content,
            language,
            category,
            meter,
            order,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
          });
          showToast("Poem updated successfully.");
        } else {
          await db.collection("poems").add({
            title,
            content,
            language,
            category,
            meter,
            order,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
          });
          showToast("Poem published successfully.");
        }
        resetForm();
      } catch (err) {
        console.error(err);
        showToast("Failed to save poem: " + err.message, true);
      } finally {
        savePoemBtn.disabled = false;
      }
    });
  }

  function subscribePoems() {
    if (!db) return;
    if (unsubscribePoems) unsubscribePoems();
    unsubscribePoems = db
      .collection("poems")
      .orderBy("order", "asc")
      .onSnapshot(
        (snapshot) => {
          allPoems = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          if (!editingIdInput.value && orderInput) {
            orderInput.value = String(allPoems.length + 1);
          }
          renderPoemsList();
        },
        (err) => {
          console.error(err);
          showToast("Error loading poems: " + err.message, true);
        }
      );
  }

  // -------------------------------------------------------
  // FIREBASE INIT & AUTH
  // -------------------------------------------------------
  const configured = typeof window.isFirebaseConfigured === "function" && window.isFirebaseConfigured();
  if (!configured || typeof window.firebase === "undefined") {
    if (configBanner) configBanner.classList.remove("hidden");
    updateLivePreview();
    return;
  }

  if (!firebase.apps.length) {
    firebase.initializeApp(window.PADYA_FIREBASE_CONFIG);
  }
  auth = firebase.auth();
  db = firebase.firestore();

  auth.onAuthStateChanged((user) => {
    if (user) {
      if (authSection) authSection.classList.add("hidden");
      if (dashboardSection) dashboardSection.classList.remove("hidden");
      if (logoutBtn) logoutBtn.classList.remove("hidden");
      if (adminEmailBadge) {
        adminEmailBadge.textContent = user.email || "Admin";
        adminEmailBadge.classList.remove("hidden");
      }
      subscribePoems();
      updateLivePreview();
    } else {
      if (unsubscribePoems) {
        unsubscribePoems();
        unsubscribePoems = null;
      }
      if (dashboardSection) dashboardSection.classList.add("hidden");
      if (authSection) authSection.classList.remove("hidden");
      if (logoutBtn) logoutBtn.classList.add("hidden");
      if (adminEmailBadge) adminEmailBadge.classList.add("hidden");
    }
  });

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!auth) return;
      if (loginError) loginError.classList.add("hidden");
      loginSubmitBtn.disabled = true;
      try {
        await auth.signInWithEmailAndPassword(loginEmail.value.trim(), loginPassword.value);
        loginPassword.value = "";
      } catch (err) {
        if (loginError) {
          loginError.textContent = "Sign in failed: " + err.message;
          loginError.classList.remove("hidden");
        }
      } finally {
        loginSubmitBtn.disabled = false;
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      if (!auth) return;
      await auth.signOut();
      resetForm();
    });
  }
})();

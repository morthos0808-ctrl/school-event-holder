/*
  Event detail page: shows a single event looked up by its index in
  SCHOOL_DATA.events (event.html?id=<index>).
  Includes Secret Santa sign-up/draw and a pastry bring list.
  Shared data is stored via SCHOOL_CONFIG.sharedStore for cross-device viewing.
*/

(function () {
  const root = document.getElementById("event-detail-root");
  if (!root) {
    return;
  }

  const ICON_CALENDAR =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="3" y="4" width="18" height="18" rx="2"></rect>' +
    '<line x1="16" y1="2" x2="16" y2="6"></line>' +
    '<line x1="8" y1="2" x2="8" y2="6"></line>' +
    '<line x1="3" y1="10" x2="21" y2="10"></line>' +
    "</svg>";

  const uiState = { message: "", messageType: "", pastryMessage: "", pastryMessageType: "" };
  let shared = { participants: [], assignments: [], pastries: [] };
  let loadingShared = false;
  const PROFILE_KEY = "seh-profile";
  const SANTA_REQUIRED = 26;

  function newId() {
    return "d-" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  function getProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      const p = raw ? JSON.parse(raw) : null;
      if (p && typeof p.id === "string") {
        return { id: p.id, nickname: String(p.nickname || "") };
      }
    } catch (error) { /* ignore */ }
    return { id: "", nickname: "" };
  }

  function saveProfile(profile) {
    const next = { id: profile.id || newId(), nickname: String(profile.nickname || "").trim().slice(0, 40) };
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(next)); } catch (error) { /* ignore */ }
    return next;
  }

  function ensureProfile(nickname) {
    const current = getProfile();
    return saveProfile({ id: current.id || newId(), nickname: nickname || current.nickname });
  }

  function paramId() {
    try {
      return new URLSearchParams(window.location.search).get("id");
    } catch (error) {
      return null;
    }
  }

  function findEvent() {
    const events = (SCHOOL_DATA.events || []).map(function (event, index) {
      return getEventRange(event) ? { event: event, index: index } : null;
    }).filter(Boolean).sort(function (a, b) {
      return (
        parseLocalDate(a.event.start) - parseLocalDate(b.event.start) ||
        timeToMinutes(a.event.startTime) - timeToMinutes(b.event.startTime)
      );
    });

    if (!events.length) {
      return null;
    }

    const id = paramId();
    if (id != null && id !== "") {
      const index = Number(id);
      if (Number.isInteger(index) && index >= 0 && index < (SCHOOL_DATA.events || []).length) {
        const picked = SCHOOL_DATA.events[index];
        if (getEventRange(picked)) {
          return picked;
        }
      }
    }

    const today = startOfDay(new Date());
    const upcoming = events.find(function (item) {
      const range = getEventRange(item.event);
      return range && range.end >= today;
    });
    return (upcoming || events[0]).event;
  }

  function storeUrl() {
    const cfg = SCHOOL_CONFIG && SCHOOL_CONFIG.sharedStore;
    return cfg && cfg.url ? String(cfg.url) : "";
  }

  function joinedKey(eventId, kind) {
    return "seh-joined:" + kind + ":" + eventId;
  }

  function hasJoined(eventId, kind) {
    try {
      return localStorage.getItem(joinedKey(eventId, kind)) === "1";
    } catch (error) {
      return false;
    }
  }

  function markJoined(eventId, kind) {
    try {
      localStorage.setItem(joinedKey(eventId, kind), "1");
    } catch (error) {
      /* localStorage may be unavailable. */
    }
  }

  function clearJoined(eventId, kind) {
    try {
      localStorage.removeItem(joinedKey(eventId, kind));
    } catch (error) {
      /* localStorage may be unavailable. */
    }
  }

  function ownerOf(item) {
    return String((item && (item.ownerId || item.deviceId)) || "");
  }

  function isMine(item) {
    const profile = getProfile();
    return Boolean(profile.id) && ownerOf(item) === profile.id;
  }

  function normalizeShared(data) {
    const pastriesRaw = Array.isArray(data && data.pastries)
      ? data.pastries
      : (Array.isArray(data && data.vegetables) ? data.vegetables : []);
    const participants = (Array.isArray(data && data.participants) ? data.participants : []).map(function (p) {
      return {
        name: String(p && p.name || ""),
        className: String(p && p.className || ""),
        wish: String(p && p.wish || ""),
        nickname: String(p && p.nickname || ""),
        ownerId: String(p && (p.ownerId || p.deviceId) || ""),
        joinedAt: Number(p && p.joinedAt) || 0
      };
    }).filter(function (p) { return p.name; });
    const pastries = pastriesRaw.map(function (p) {
      return {
        name: String(p && p.name || ""),
        pastry: String(p && (p.pastry || p.vegetable) || ""),
        nickname: String(p && p.nickname || ""),
        ownerId: String(p && (p.ownerId || p.deviceId) || ""),
        joinedAt: Number(p && p.joinedAt) || 0
      };
    }).filter(function (p) { return p.name && p.pastry; });
    const assignments = (Array.isArray(data && data.assignments) ? data.assignments : []).map(function (a) {
      return { giver: String(a && a.giver || ""), receiver: String(a && a.receiver || "") };
    }).filter(function (a) { return a.giver && a.receiver; });
    return { participants: participants, assignments: assignments, pastries: pastries };
  }

  async function loadShared() {
    const url = storeUrl();
    if (!url) {
      return normalizeShared(shared);
    }
    const response = await fetch(url, { headers: { "Accept": "application/json" } });
    if (!response.ok) {
      throw new Error("load failed");
    }
    const json = await response.json();
    return normalizeShared(json && json.data ? json.data : json);
  }

  async function saveShared(data) {
    const url = storeUrl();
    if (!url) {
      shared = normalizeShared(data);
      return shared;
    }
    const response = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ name: "seh-santa", data: normalizeShared(data) })
    });
    if (!response.ok) {
      throw new Error("save failed");
    }
    const json = await response.json();
    shared = normalizeShared(json && json.data ? json.data : data);
    return shared;
  }

  function backLink() {
    return "";
  }

  function emptyState() {
    return (
      backLink() +
      '<div class="empty-state">' +
      ICON_CALENDAR +
      "<h2>" + escapeHtml(t("noEventInfoTitle")) + "</h2>" +
      "<p>" + escapeHtml(t("noEventInfoText")) + "</p>" +
      "</div>"
    );
  }

  function section(labelKey, content) {
    return (
      '<section class="event-section">' +
      "<h3>" + escapeHtml(t(labelKey)) + "</h3>" +
      content +
      "</section>"
    );
  }

  function posterSection(event) {
    const poster = event && event.poster;
    const src = safeUrl(poster && poster.src);
    if (!src) {
      return section("eventPoster", '<p class="muted">' + escapeHtml(t("noPoster")) + "</p>");
    }
    const alt = L(poster.alt) || L(event.title) || t("eventPoster");
    return (
      '<section class="event-poster" aria-label="' + escapeHtml(t("eventPoster")) + '">' +
      '<img class="event-poster-img" src="' + escapeHtml(src) + '" alt="' + escapeHtml(alt) + '" loading="eager" fetchpriority="high" decoding="async">' +
      "</section>"
    );
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function makeAssignments(participants) {
    const givers = participants.map(function (p) { return p.name; });
    if (givers.length < 2) {
      return null;
    }
    for (let attempt = 0; attempt < 200; attempt += 1) {
      const receivers = shuffle(givers);
      let ok = true;
      for (let i = 0; i < givers.length; i += 1) {
        if (givers[i].toLowerCase() === receivers[i].toLowerCase()) {
          ok = false;
          break;
        }
      }
      if (ok) {
        return givers.map(function (giver, i) {
          return { giver: giver, receiver: receivers[i] };
        });
      }
    }
    return null;
  }

  function profileNotice() {
    const profile = getProfile();
    if (profile.nickname) {
      return '<p class="profile-status profile-status-inline">' + escapeHtml(t("signedInAs")) + ' <strong>' + escapeHtml(profile.nickname) + '</strong></p>';
    }
    return '<p class="santa-message is-error" role="status">' + escapeHtml(t("needAccount")) + ' <a class="text-link" href="index.html">' + escapeHtml(t("goToSignIn")) + '</a></p>';
  }

  function santaSection(event) {
    const eventId = eventKey(event);
    const participants = shared.participants;
    const assignments = shared.assignments;
    const profile = getProfile();
    const joined = hasJoined(eventId, "santa") || participants.some(function (p) { return isMine(p); });

    const participantRows = participants.length
      ? participants.map(function (p, index) {
          const mine = isMine(p);
          return (
            "<li class=\"santa-person\">" +
            '<div class="santa-person-main">' +
            '<span class="santa-person-name">' + escapeHtml(p.name) + "</span>" +
            '<span class="santa-person-class">' + escapeHtml(p.className || "") + "</span>" +
            (p.nickname ? '<span class="santa-person-nick">@' + escapeHtml(p.nickname) + "</span>" : "") +
            "</div>" +
            '<p class="santa-person-wish"><span class="santa-wish-label">' + escapeHtml(t("santaWish")) + ':</span> ' + escapeHtml(p.wish || "") + "</p>" +
            (mine ? '<button type="button" class="btn btn-ghost btn-small btn-danger santa-delete" data-delete-kind="santa" data-delete-index="' + index + '">' + escapeHtml(t("deleteMyEntry")) + "</button>" : "") +
            "</li>"
          );
        }).join("")
      : '<li class="muted">' + escapeHtml(t("noParticipants")) + "</li>";

    const byName = {};
    participants.forEach(function (p) { byName[String(p.name).toLowerCase()] = p; });

    const assignmentRows = assignments.length
      ? assignments.map(function (a) {
          const recv = byName[String(a.receiver).toLowerCase()] || {};
          const wish = recv.wish ? ' <span class="santa-assignment-wish">(' + escapeHtml(t("santaWish")) + ": " + escapeHtml(recv.wish) + ")</span>" : "";
          return (
            "<li class=\"santa-assignment\">" +
            '<span class="santa-giver">' + escapeHtml(a.giver) + "</span>" +
            '<span class="santa-arrow" aria-hidden="true">&rarr;</span>' +
            '<span class="santa-receiver">' + escapeHtml(a.receiver) + wish + "</span>" +
            "</li>"
          );
        }).join("")
      : '<li class="muted">' + escapeHtml(t("noAssignments")) + "</li>";

    const msg = uiState.message
      ? '<p class="santa-message ' + (uiState.messageType === "error" ? "is-error" : "is-ok") + '" role="status">' + escapeHtml(uiState.message) + "</p>"
      : "";

    return (
      '<div class="santa" data-event-id="' + escapeHtml(eventId) + '">' +
      '<p class="santa-hint">' + escapeHtml(t("secretSantaHint")) + "</p>" +
      profileNotice() +
      (joined
        ? '<p class="santa-message is-ok" role="status">' + escapeHtml(t("santaAlreadyJoined")) + "</p>"
        : (!profile.nickname
          ? ''
          : '<form class="santa-form" id="santa-form" novalidate>' +
            '<label class="santa-field"><span>' + escapeHtml(t("yourName")) + '</span><input type="text" name="name" required maxlength="60" autocomplete="name"></label>' +
            '<label class="santa-field"><span>' + escapeHtml(t("yourClass")) + '</span><input type="text" name="className" required maxlength="40"></label>' +
            '<label class="santa-field santa-field-full"><span>' + escapeHtml(t("yourWish")) + '</span><textarea name="wish" required maxlength="200" rows="2"></textarea></label>' +
            '<div class="santa-form-actions"><button type="submit" class="btn btn-primary">' + escapeHtml(t("joinSecretSanta")) + "</button></div>" +
            "</form>")) +
      msg +
      '<div class="santa-block">' +
      "<h4>" + escapeHtml(t("participants")) + ' <span class="santa-count">(' + participants.length + " / " + SANTA_REQUIRED + ")</span></h4>" +
      '<ul class="santa-list">' + participantRows + "</ul>" +
      "</div>" +
      '<div class="santa-block">' +
      '<div class="santa-block-head"><h4>' + escapeHtml(t("assignments")) + "</h4>" +
      '<div class="santa-actions">' +
      '<button type="button" class="btn btn-primary btn-small" id="santa-draw"' + (participants.length < SANTA_REQUIRED ? " disabled" : "") + ">" + escapeHtml(t("drawSecretSanta")) + "</button>" +
      "</div></div>" +
      '<p class="santa-note">' + escapeHtml(t("santaNeedExact").replace("{count}", String(SANTA_REQUIRED))) + "</p>" +
      '<ul class="santa-assignments">' + assignmentRows + "</ul>" +
      '<p class="santa-note">' + escapeHtml(t("santaLocalNote")) + (loadingShared ? " ..." : "") + "</p>" +
      "</div>" +
      "</div>"
    );
  }

  function pastrySection(event) {
    const eventId = eventKey(event);
    const items = shared.pastries;
    const profile = getProfile();
    const joined = hasJoined(eventId, "pastry") || items.some(function (p) { return isMine(p); });

    const rows = items.length
      ? items.map(function (item, index) {
          const value = item.pastry || item.vegetable || "";
          const mine = isMine(item);
          return (
            '<li class="pastry-row">' +
            '<div class="pastry-row-main"><span class="pastry-name">' + escapeHtml(item.name) + "</span>" +
            (item.nickname ? '<span class="santa-person-nick">@' + escapeHtml(item.nickname) + "</span>" : "") +
            '<span class="pastry-item">' + escapeHtml(value) + "</span></div>" +
            (mine ? '<button type="button" class="btn btn-ghost btn-small btn-danger santa-delete" data-delete-kind="pastry" data-delete-index="' + index + '">' + escapeHtml(t("deleteMyEntry")) + "</button>" : "") +
            "</li>"
          );
        }).join("")
      : '<li class="muted">' + escapeHtml(t("noPastries")) + "</li>";

    const msg = uiState.pastryMessage
      ? '<p class="santa-message ' + (uiState.pastryMessageType === "error" ? "is-error" : "is-ok") + '" role="status">' + escapeHtml(uiState.pastryMessage) + "</p>"
      : "";

    return (
      '<div class="santa pastry-bank" data-event-id="' + escapeHtml(eventId) + '">' +
      '<h4 class="pastry-title">' + escapeHtml(t("pastryTitle")) + "</h4>" +
      '<p class="santa-hint">' + escapeHtml(t("pastryHint")) + "</p>" +
      profileNotice() +
      (joined
        ? '<p class="santa-message is-ok" role="status">' + escapeHtml(t("santaAlreadyJoined")) + "</p>"
        : (!profile.nickname
          ? ''
          : '<form class="santa-form pastry-form" id="pastry-form" novalidate>' +
            '<label class="santa-field"><span>' + escapeHtml(t("yourName")) + '</span><input type="text" name="name" required maxlength="60" autocomplete="name"></label>' +
            '<label class="santa-field"><span>' + escapeHtml(t("yourPastry")) + '</span><input type="text" name="pastry" required maxlength="60"></label>' +
            '<div class="santa-form-actions"><button type="submit" class="btn btn-primary">' + escapeHtml(t("joinPastry")) + "</button></div>" +
            "</form>")) +
      msg +
      '<div class="santa-block">' +
      "<h4>" + escapeHtml(t("pastryBank")) + ' <span class="santa-count">(' + items.length + ")</span></h4>" +
      '<ul class="pastry-list">' + rows + "</ul>" +
      "</div>" +
      "</div>"
    );
  }

  function detail(event) {
    const title = L(event.title) || t("eventsTitle");
    const location = L(event.location);
    const description = L(event.description);
    const participation = L(event.participation);

    const category = event.category
      ? '<span class="event-category ' + eventCategoryClass(event) + '">' + escapeHtml(eventCategoryLabel(event)) + "</span>"
      : "";

    const howContent =
      '<p class="event-text">' + escapeHtml(participation || "") + "</p>" +
      (event.secretSanta ? '<div id="santa-slot">' + santaSection(event) + '</div><div id="pastry-slot">' + pastrySection(event) + "</div>" : "");

    return (
      backLink() +
      '<article class="event-detail-view">' +
      '<div class="event-detail-head">' +
      "<h2>" + escapeHtml(title) + category + "</h2>" +
      "</div>" +
      posterSection(event) +
      section("whatIsIt", '<p class="event-text">' + escapeHtml(description || "") + "</p>") +
      section("when", '<p class="event-text">' + escapeHtml(formatEventWhen(event)) + "</p>") +
      section("where", '<p class="event-text">' + escapeHtml(location || "") + "</p>") +
      section("howToParticipate", howContent) +
      "</article>"
    );
  }

  function render() {
    const event = findEvent();
    if (!event) {
      root.innerHTML = emptyState();
      return;
    }
    root.innerHTML = detail(event);
  }

  function renderDynamic() {
    const event = findEvent();
    if (!event || !event.secretSanta) return;
    const santaSlot = document.getElementById("santa-slot");
    const pastrySlot = document.getElementById("pastry-slot");
    if (santaSlot) santaSlot.innerHTML = santaSection(event);
    if (pastrySlot) pastrySlot.innerHTML = pastrySection(event);
  }

  function setMessage(text, type) {
    uiState.message = text || "";
    uiState.messageType = type || "";
  }

  function setPastryMessage(text, type) {
    uiState.pastryMessage = text || "";
    uiState.pastryMessageType = type || "";
  }

  function reconcileJoinedFlags() {
    const event = findEvent();
    if (!event) return;
    const eventId = eventKey(event);
    const profile = getProfile();
    if (!profile.id) return;
    const mineSanta = shared.participants.some(function (p) { return ownerOf(p) === profile.id; });
    const minePastry = shared.pastries.some(function (p) { return ownerOf(p) === profile.id; });
    if (hasJoined(eventId, "santa") && !mineSanta) clearJoined(eventId, "santa");
    if (hasJoined(eventId, "pastry") && !minePastry) clearJoined(eventId, "pastry");
  }

  async function refreshShared() {
    try {
      loadingShared = true;
      shared = await loadShared();
      reconcileJoinedFlags();
    } catch (error) {
      /* keep existing state */
    } finally {
      loadingShared = false;
      if (document.getElementById("santa-slot")) {
        renderDynamic();
      } else {
        render();
      }
    }
  }

  root.addEventListener("submit", async function (event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) {
      return;
    }

    if (form.id === "santa-form") {
      event.preventDefault();
      const container = form.closest(".santa");
      const eventId = container ? container.getAttribute("data-event-id") : null;
      if (!eventId) return;

      const profile = getProfile();
      const nickname = String(profile.nickname || "").trim();
      const name = String(form.elements.name.value || "").trim();
      const className = String(form.elements.className.value || "").trim();
      const wish = String(form.elements.wish.value || "").trim();
      if (!nickname) { setMessage(t("needAccount"), "error"); render(); return; }
      if (!name || !className || !wish) return;

      try {
        const latest = await loadShared();
        const mine = latest.participants.some(function (p) { return ownerOf(p) === profile.id; });
        if (mine || hasJoined(eventId, "santa")) {
          markJoined(eventId, "santa");
          shared = latest;
          setMessage(t("santaAlreadyJoined"), "error");
          render();
          return;
        }
        const exists = latest.participants.some(function (p) {
          return String(p.name).toLowerCase() === name.toLowerCase();
        });
        if (exists) {
          shared = latest;
          setMessage(t("santaDuplicate"), "error");
          render();
          return;
        }
        latest.participants.push({ name: name, className: className, wish: wish, nickname: profile.nickname, ownerId: profile.id, joinedAt: Date.now() });
        latest.assignments = [];
        shared = await saveShared(latest);
        markJoined(eventId, "santa");
        setMessage(t("santaSaved"), "ok");
        render();
      } catch (error) {
        setMessage(t("uploadFailed"), "error");
        render();
      }
      return;
    }

    if (form.id === "pastry-form") {
      event.preventDefault();
      const container = form.closest(".pastry-bank");
      const eventId = container ? container.getAttribute("data-event-id") : null;
      if (!eventId) return;

      const profile = getProfile();
      const nickname = String(profile.nickname || "").trim();
      const name = String(form.elements.name.value || "").trim();
      const pastry = String(form.elements.pastry.value || "").trim();
      if (!nickname) { setPastryMessage(t("needAccount"), "error"); render(); return; }
      if (!name || !pastry) return;

      try {
        const latest = await loadShared();
        const mine = latest.pastries.some(function (p) { return ownerOf(p) === profile.id; });
        if (mine || hasJoined(eventId, "pastry")) {
          markJoined(eventId, "pastry");
          shared = latest;
          setPastryMessage(t("santaAlreadyJoined"), "error");
          render();
          return;
        }
        const exists = latest.pastries.some(function (p) {
          return String(p.name).toLowerCase() === name.toLowerCase();
        });
        if (exists) {
          shared = latest;
          setPastryMessage(t("pastryDuplicate"), "error");
          render();
          return;
        }
        latest.pastries.push({ name: name, pastry: pastry, nickname: profile.nickname, ownerId: profile.id, joinedAt: Date.now() });
        shared = await saveShared(latest);
        markJoined(eventId, "pastry");
        setPastryMessage(t("pastrySaved"), "ok");
        render();
      } catch (error) {
        setPastryMessage(t("uploadFailed"), "error");
        render();
      }
    }
  });

  root.addEventListener("click", async function (event) {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const deleteBtn = target.closest(".santa-delete");
    if (deleteBtn) {
      const kind = deleteBtn.getAttribute("data-delete-kind");
      const index = Number(deleteBtn.getAttribute("data-delete-index"));
      if (!Number.isInteger(index) || index < 0) return;
      const profile = getProfile();
      if (!profile.id) return;
      try {
        const latest = await loadShared();
        if (kind === "santa") {
          const item = latest.participants[index];
          if (!item || ownerOf(item) !== profile.id) { render(); return; }
          latest.participants.splice(index, 1);
          latest.assignments = [];
          shared = await saveShared(latest);
          clearJoined(eventKey(findEvent()), "santa");
          setMessage(t("entryDeleted"), "ok");
          render();
        } else if (kind === "pastry") {
          const item = latest.pastries[index];
          if (!item || ownerOf(item) !== profile.id) { render(); return; }
          latest.pastries.splice(index, 1);
          shared = await saveShared(latest);
          clearJoined(eventKey(findEvent()), "pastry");
          setPastryMessage(t("entryDeleted"), "ok");
          render();
        }
      } catch (error) {
        if (kind === "pastry") { setPastryMessage(t("uploadFailed"), "error"); }
        else { setMessage(t("uploadFailed"), "error"); }
        render();
      }
      return;
    }

    if (target.closest("#santa-draw")) {
      const container = target.closest(".santa");
      const eventId = container ? container.getAttribute("data-event-id") : null;
      if (!eventId) return;
      try {
        const latest = await loadShared();
        if (latest.participants.length < SANTA_REQUIRED) {
          shared = latest;
          setMessage(t("santaNeedExact").replace("{count}", String(SANTA_REQUIRED)), "error");
          render();
          return;
        }
        const assignments = makeAssignments(latest.participants);
        if (!assignments) {
          setMessage(t("santaNotPossible"), "error");
          render();
          return;
        }
        latest.assignments = assignments;
        shared = await saveShared(latest);
        setMessage("", "");
        render();
      } catch (error) {
        setMessage(t("uploadFailed"), "error");
        render();
      }
    }
  });

  render();
  refreshShared();
  document.addEventListener("langchange", render);
})();

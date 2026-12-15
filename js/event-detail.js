/*
  Event detail page: shows a single event looked up by its index in
  SCHOOL_DATA.events (event.html?id=<index>).
  Includes an optional Secret Santa sign-up and random draw (no self-assign).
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

  const santaState = { message: "", messageType: "" };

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

  function santaKey(eventId) {
    return "seh-santa:" + eventId;
  }

  function santaJoinedKey(eventId) {
    return "seh-santa-joined:" + eventId;
  }

  function loadSanta(eventId) {
    try {
      const raw = localStorage.getItem(santaKey(eventId));
      const data = raw ? JSON.parse(raw) : null;
      return {
        participants: Array.isArray(data && data.participants) ? data.participants : [],
        assignments: Array.isArray(data && data.assignments) ? data.assignments : []
      };
    } catch (error) {
      return { participants: [], assignments: [] };
    }
  }

  function saveSanta(eventId, data) {
    try {
      localStorage.setItem(santaKey(eventId), JSON.stringify(data));
    } catch (error) {
      /* localStorage may be unavailable. */
    }
  }

  function hasJoinedSanta(eventId) {
    try {
      return localStorage.getItem(santaJoinedKey(eventId)) === "1";
    } catch (error) {
      return false;
    }
  }

  function markSantaJoined(eventId) {
    try {
      localStorage.setItem(santaJoinedKey(eventId), "1");
    } catch (error) {
      /* localStorage may be unavailable. */
    }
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
      '<img class="event-poster-img" src="' + escapeHtml(src) + '" alt="' + escapeHtml(alt) + '">' +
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

  function santaSection(event) {
    const eventId = eventKey(event);
    const data = loadSanta(eventId);
    const participants = data.participants;
    const assignments = data.assignments;
    const joined = hasJoinedSanta(eventId);

    const participantRows = participants.length
      ? participants.map(function (p) {
          return (
            "<li class=\"santa-person\">" +
            '<div class="santa-person-main">' +
            '<span class="santa-person-name">' + escapeHtml(p.name) + "</span>" +
            '<span class="santa-person-class">' + escapeHtml(p.className || "") + "</span>" +
            "</div>" +
            '<p class="santa-person-wish"><span class="santa-wish-label">' + escapeHtml(t("santaWish")) + ':</span> ' + escapeHtml(p.wish || "") + "</p>" +
            '<button type="button" class="btn btn-ghost btn-small santa-remove" data-name="' + escapeHtml(p.name) + '">' + escapeHtml(t("remove")) + "</button>" +
            "</li>"
          );
        }).join("")
      : '<li class="muted">' + escapeHtml(t("noParticipants")) + "</li>";

    const byName = {};
    participants.forEach(function (p) { byName[p.name.toLowerCase()] = p; });

    const assignmentRows = assignments.length
      ? assignments.map(function (a) {
          const recv = byName[a.receiver.toLowerCase()] || {};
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

    const msg = santaState.message
      ? '<p class="santa-message ' + (santaState.messageType === "error" ? "is-error" : "is-ok") + '" role="status">' + escapeHtml(santaState.message) + "</p>"
      : "";

    return (
      '<div class="santa" data-event-id="' + escapeHtml(eventId) + '">' +
      '<p class="santa-hint">' + escapeHtml(t("secretSantaHint")) + "</p>" +
      (joined
        ? '<p class="santa-message is-ok" role="status">' + escapeHtml(t("santaAlreadyJoined")) + "</p>"
        : '<form class="santa-form" id="santa-form" novalidate>' +
          '<label class="santa-field"><span>' + escapeHtml(t("yourName")) + '</span><input type="text" name="name" required maxlength="60" autocomplete="name"></label>' +
          '<label class="santa-field"><span>' + escapeHtml(t("yourClass")) + '</span><input type="text" name="className" required maxlength="40"></label>' +
          '<label class="santa-field santa-field-full"><span>' + escapeHtml(t("yourWish")) + '</span><textarea name="wish" required maxlength="200" rows="2"></textarea></label>' +
          '<div class="santa-form-actions"><button type="submit" class="btn btn-primary">' + escapeHtml(t("joinSecretSanta")) + "</button></div>" +
          "</form>") +
      msg +
      '<div class="santa-block">' +
      "<h4>" + escapeHtml(t("participants")) + ' <span class="santa-count">(' + participants.length + ")</span></h4>" +
      '<ul class="santa-list">' + participantRows + "</ul>" +
      "</div>" +
      '<div class="santa-block">' +
      '<div class="santa-block-head"><h4>' + escapeHtml(t("assignments")) + "</h4>" +
      '<div class="santa-actions">' +
      '<button type="button" class="btn btn-primary btn-small" id="santa-draw">' + escapeHtml(t("drawSecretSanta")) + "</button>" +
      "</div></div>" +
      '<ul class="santa-assignments">' + assignmentRows + "</ul>" +
      '<p class="santa-note">' + escapeHtml(t("santaLocalNote")) + "</p>" +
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
      (event.secretSanta ? santaSection(event) : "");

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

  function setMessage(text, type) {
    santaState.message = text || "";
    santaState.messageType = type || "";
  }

  root.addEventListener("submit", function (event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || form.id !== "santa-form") {
      return;
    }
    event.preventDefault();
    const container = form.closest(".santa");
    const eventId = container ? container.getAttribute("data-event-id") : null;
    if (!eventId) {
      return;
    }

    if (hasJoinedSanta(eventId)) {
      setMessage(t("santaAlreadyJoined"), "error");
      render();
      return;
    }

    const name = String(form.elements.name.value || "").trim();
    const className = String(form.elements.className.value || "").trim();
    const wish = String(form.elements.wish.value || "").trim();
    if (!name || !className || !wish) {
      return;
    }

    const data = loadSanta(eventId);
    const exists = data.participants.some(function (p) {
      return p.name.toLowerCase() === name.toLowerCase();
    });
    if (exists) {
      markSantaJoined(eventId);
      setMessage(t("santaDuplicate"), "error");
      render();
      return;
    }

    data.participants.push({ name: name, className: className, wish: wish, joinedAt: Date.now() });
    data.assignments = [];
    saveSanta(eventId, data);
    markSantaJoined(eventId);
    setMessage(t("santaSaved"), "ok");
    render();
  });

  root.addEventListener("click", function (event) {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const removeBtn = target.closest(".santa-remove");
    if (removeBtn) {
      const container = removeBtn.closest(".santa");
      const eventId = container ? container.getAttribute("data-event-id") : null;
      const name = removeBtn.getAttribute("data-name");
      if (!eventId || !name) {
        return;
      }
      const data = loadSanta(eventId);
      data.participants = data.participants.filter(function (p) {
        return p.name.toLowerCase() !== name.toLowerCase();
      });
      data.assignments = [];
      saveSanta(eventId, data);
      setMessage("", "");
      render();
      return;
    }

    if (target.closest("#santa-draw")) {
      const container = target.closest(".santa");
      const eventId = container ? container.getAttribute("data-event-id") : null;
      if (!eventId) {
        return;
      }
      const data = loadSanta(eventId);
      if (data.participants.length < 2) {
        setMessage(t("santaNeedMore"), "error");
        render();
        return;
      }
      const assignments = makeAssignments(data.participants);
      if (!assignments) {
        setMessage(t("santaNotPossible"), "error");
        render();
        return;
      }
      data.assignments = assignments;
      saveSanta(eventId, data);
      setMessage("", "");
      render();
    }
  });

  render();
  document.addEventListener("langchange", render);
})();

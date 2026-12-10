/*
  Event detail page: shows a single event looked up by its index in
  SCHOOL_DATA.events (event.html?id=<index>).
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

  function paramId() {
    try {
      return new URLSearchParams(window.location.search).get("id");
    } catch (error) {
      return null;
    }
  }

  function findEvent() {
    const events = SCHOOL_DATA.events || [];
    const id = paramId();

    if (id == null || id === "") {
      return null;
    }

    const index = Number(id);
    if (!Number.isInteger(index) || index < 0 || index >= events.length) {
      return null;
    }

    const event = events[index];
    if (!getEventRange(event)) {
      return null;
    }

    return event;
  }

  function backLink() {
    return (
      '<a class="back-link" href="events.html">' +
      "&larr; " + escapeHtml(t("backToEvents")) +
      "</a>"
    );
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

  function section(key, inner) {
    if (!inner) {
      return "";
    }

    return (
      '<section class="event-section">' +
      "<h3>" + escapeHtml(t(key)) + "</h3>" +
      inner +
      "</section>"
    );
  }

  function contactHtml(event) {
    const parts = [];
    const text = L(event.contact);

    if (text) {
      parts.push("<span>" + escapeHtml(text) + "</span>");
    }
    if (event.contactEmail) {
      const email = String(event.contactEmail).trim();
      parts.push(
        '<a href="mailto:' + escapeHtml(email) + '">' + escapeHtml(email) + "</a>"
      );
    }
    if (event.contactPhone) {
      const phone = String(event.contactPhone).trim();
      const tel = phone.replace(/[^\d+]/g, "");
      parts.push(
        '<a href="tel:' + escapeHtml(tel) + '">' + escapeHtml(phone) + "</a>"
      );
    }

    return parts.length ? '<p class="contact-line">' + parts.join("") + "</p>" : "";
  }

  function detail(event) {
    const title = L(event.title) || t("eventsTitle");
    const location = L(event.location);
    const description = L(event.description);
    const audience = L(event.audience);
    const participation = L(event.participation);

    const category = event.category
      ? '<span class="event-category ' +
        eventCategoryClass(event) +
        '">' +
        escapeHtml(eventCategoryLabel(event)) +
        "</span>"
      : "";

    return (
      backLink() +
      '<article class="event-detail-view">' +
      '<div class="event-detail-head">' +
      "<h2>" + escapeHtml(title) + category + "</h2>" +
      "</div>" +
      section("when", "<p>" + escapeHtml(formatEventWhen(event)) + "</p>") +
      section("where", "<p>" + escapeHtml(location || "—") + "</p>") +
      section("whatIsIt", description ? "<p>" + escapeHtml(description) + "</p>" : "") +
      section("howToParticipate", participation ? "<p>" + escapeHtml(participation) + "</p>" : "") +
      section("audience", audience ? "<p>" + escapeHtml(audience) + "</p>" : "") +
      section("contact", contactHtml(event)) +
      '<section class="event-section" id="event-files-section">' +
      "<h3>" + escapeHtml(t("materials")) + "</h3>" +
      '<div id="event-files-static">' + renderAttachments(event.attachments) + "</div>" +
      '<div id="event-files-remote"></div>' +
      '<div id="event-files-admin"></div>' +
      "</section>" +
      "</article>"
    );
  }

  function render() {
    const event = findEvent();
    root.innerHTML = event ? detail(event) : emptyState();
    if (event && window.EventUploads) {
      EventUploads.mount(root, event);
    }
  }

  render();
  document.addEventListener("langchange", render);
})();

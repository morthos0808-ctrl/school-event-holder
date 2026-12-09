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

  function detail(event) {
    const title = L(event.title) || t("eventsTitle");
    const location = L(event.location);
    const description = L(event.description);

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
      '<dl class="meta">' +
      "<div><dt>" + escapeHtml(t("when")) + "</dt><dd>" +
      escapeHtml(formatEventWhen(event)) + "</dd></div>" +
      "<div><dt>" + escapeHtml(t("where")) + "</dt><dd>" +
      escapeHtml(location || "—") + "</dd></div>" +
      "</dl>" +
      (description
        ? '<div class="event-detail-desc"><h3>' +
          escapeHtml(t("description")) +
          "</h3><p>" + escapeHtml(description) + "</p></div>"
        : "") +
      "</article>"
    );
  }

  function render() {
    const event = findEvent();
    root.innerHTML = event ? detail(event) : emptyState();
  }

  render();
  document.addEventListener("langchange", render);
})();

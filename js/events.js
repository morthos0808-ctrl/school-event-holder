/*
  Events page: a chronological list of events. Each event links to its own
  detail page (event.html).
*/

(function () {
  const root = document.getElementById("events-root");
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

  function emptyState() {
    return (
      '<div class="empty-state">' +
      ICON_CALENDAR +
      "<h2>" + escapeHtml(t("noEventsTitle")) + "</h2>" +
      "<p>" + escapeHtml(t("noEventsText")) + "</p>" +
      "<p><code>js/data.js</code></p>" +
      "</div>"
    );
  }

  function field(labelKey, value) {
    if (!value) {
      return "";
    }
    return (
      "<div><dt>" + escapeHtml(t(labelKey)) + "</dt><dd>" +
      escapeHtml(value) + "</dd></div>"
    );
  }

  function note(labelKey, value) {
    if (!value) {
      return "";
    }
    return (
      '<div class="card-note">' +
      '<span class="card-note-label">' + escapeHtml(t(labelKey)) + "</span>" +
      "<p>" + escapeHtml(value) + "</p>" +
      "</div>"
    );
  }

  function card(item) {
    const event = item.event;
    const title = L(event.title) || t("eventsTitle");
    const location = L(event.location);
    const description = L(event.description);
    const participation = L(event.participation);
    const audience = L(event.audience);

    const category = event.category
      ? '<span class="event-category ' +
        eventCategoryClass(event) +
        '">' +
        escapeHtml(eventCategoryLabel(event)) +
        "</span>"
      : "";

    return (
      '<article class="event-card">' +
      '<div class="event-head">' +
      "<h3>" + escapeHtml(title) + category + "</h3>" +
      "</div>" +
      '<dl class="meta">' +
      field("when", formatEventWhen(event)) +
      field("where", location) +
      field("audience", audience) +
      "</dl>" +
      note("whatIsIt", description) +
      note("howToParticipate", participation) +
      '<div class="event-card-actions">' +
      '<a class="btn btn-ghost btn-small" href="event.html?id=' +
      item.index +
      '">' +
      escapeHtml(t("viewEventDetails")) +
      "</a>" +
      "</div>" +
      "</article>"
    );
  }

  function render() {
    const events = (SCHOOL_DATA.events || [])
      .map(function (event, index) {
        return getEventRange(event) ? { event: event, index: index } : null;
      })
      .filter(Boolean)
      .sort(function (a, b) {
        return (
          parseLocalDate(a.event.start) - parseLocalDate(b.event.start) ||
          timeToMinutes(a.event.startTime) - timeToMinutes(b.event.startTime)
        );
      });

    if (!events.length) {
      root.innerHTML = emptyState();
      return;
    }

    root.innerHTML =
      '<div class="event-list">' +
      events
        .map(function (item) {
          return card(item);
        })
        .join("") +
      "</div>";
  }

  render();
  document.addEventListener("langchange", render);
})();

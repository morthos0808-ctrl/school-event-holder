/*
  Assemblies page: a numbered, chronological list of weekly assemblies.
*/

(function () {
  const root = document.getElementById("assemblies-root");
  if (!root) {
    return;
  }

  const ICON_PEOPLE =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>' +
    '<circle cx="9" cy="7" r="4"></circle>' +
    '<path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>' +
    '<path d="M16 3.13a4 4 0 0 1 0 7.75"></path>' +
    "</svg>";

  function section(title, content, id) {
    return (
      "<section aria-labelledby=\"" + id + "\">" +
      '<h2 class="section-title" id="' + id + '">' + escapeHtml(title) + "</h2>" +
      content +
      "</section>"
    );
  }

  function emptyState() {
    return (
      '<div class="empty-state">' +
      ICON_PEOPLE +
      "<h2>" + escapeHtml(t("noAssembliesTitle")) + "</h2>" +
      "<p>" + escapeHtml(t("noAssembliesText")) + "</p>" +
      "<p><code>js/data.js</code></p>" +
      "</div>"
    );
  }

  function card(item, isNext) {
    const when = formatDate(item._date);
    const time = formatTime(item.time);
    const whenText = time ? when + " · " + time : when;
    const speaker = L(item.speaker);
    const location = L(item.location);

    const topics = (Array.isArray(item.topics) ? item.topics : [])
      .slice()
      .sort(function (a, b) {
        return (Number(a.order) || 0) - (Number(b.order) || 0);
      })
      .map(function (topic) {
        return L(topic);
      })
      .filter(Boolean)
      .map(function (text) {
        return "<li>" + escapeHtml(text) + "</li>";
      })
      .join("");

    return (
      '<article class="assembly-card' + (isNext ? " is-next" : "") + '">' +
      '<div class="assembly-seq" aria-hidden="true">#' + item._seq + "</div>" +
      '<div class="assembly-body">' +
      '<div class="assembly-head">' +
      "<h3>" + escapeHtml(t("assemblyNumber")) + " " + item._seq + "</h3>" +
      (isNext ? '<span class="badge">' + escapeHtml(t("nextAssembly")) + "</span>" : "") +
      "</div>" +
      '<dl class="meta">' +
      "<div><dt>" + escapeHtml(t("when")) + "</dt><dd>" + escapeHtml(whenText) + "</dd></div>" +
      "<div><dt>" + escapeHtml(t("who")) + "</dt><dd>" + escapeHtml(speaker || "—") + "</dd></div>" +
      "<div><dt>" + escapeHtml(t("where")) + "</dt><dd>" + escapeHtml(location || "—") + "</dd></div>" +
      "</dl>" +
      (topics
        ? '<div class="topics"><h4>' + escapeHtml(t("topics")) + "</h4><ol>" + topics + "</ol></div>"
        : "") +
      "</div>" +
      "</article>"
    );
  }

  function render() {
    const assemblies = (SCHOOL_DATA.assemblies || [])
      .map(function (item) {
        return Object.assign({}, item, { _date: parseLocalDate(item.date) });
      })
      .filter(function (item) {
        return item._date;
      })
      .sort(function (a, b) {
        return a._date - b._date || timeToMinutes(a.time) - timeToMinutes(b.time);
      })
      .map(function (item, index) {
        return Object.assign({}, item, { _seq: index + 1 });
      });

    if (!assemblies.length) {
      root.innerHTML = emptyState();
      return;
    }

    const today = startOfDay(new Date());
    const nextIndex = assemblies.findIndex(function (item) {
      return item._date >= today;
    });
    const next = nextIndex >= 0 ? assemblies[nextIndex] : null;
    const upcoming = nextIndex >= 0 ? assemblies.slice(nextIndex + 1) : [];
    const past = assemblies
      .filter(function (item) {
        return item._date < today;
      })
      .reverse();

    let html = '<div class="assemblies">';

    if (next) {
      html += section(t("nextAssembly"), card(next, true), "next-assemblies-title");
    }

    if (upcoming.length) {
      html += section(
        t("upcomingAssemblies"),
        '<div class="assembly-list">' +
          upcoming
            .map(function (item) {
              return card(item, false);
            })
            .join("") +
          "</div>",
        "upcoming-assemblies-title"
      );
    } else if (!next && past.length) {
      html += '<p class="muted">' + escapeHtml(t("noUpcoming")) + "</p>";
    }

    if (past.length) {
      html +=
        '<section class="past" aria-labelledby="past-assemblies-title">' +
        '<h2 class="section-title" id="past-assemblies-title">' +
        escapeHtml(t("pastAssemblies")) +
        "</h2>" +
        '<div class="assembly-list">' +
        past
          .map(function (item) {
            return card(item, false);
          })
          .join("") +
        "</div>" +
        "</section>";
    }

    html += "</div>";
    root.innerHTML = html;
  }

  render();
  document.addEventListener("langchange", render);
})();

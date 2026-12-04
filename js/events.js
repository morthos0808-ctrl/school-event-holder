/*
  Events page: month calendar with event markers and a day detail panel.
*/

(function () {
  const grid = document.getElementById("calendar-grid");
  const weekdaysEl = document.getElementById("calendar-weekdays");
  const titleEl = document.getElementById("calendar-title");
  const detailEl = document.getElementById("event-detail");
  const emptyEl = document.getElementById("events-empty");

  if (!grid || !weekdaysEl || !titleEl || !detailEl) {
    return;
  }

  const today = startOfDay(new Date());
  const state = {
    year: today.getFullYear(),
    month: today.getMonth(),
    selected: toISODate(today)
  };

  const events = (SCHOOL_DATA.events || []).filter(function (event) {
    return getEventRange(event);
  });

  const CATEGORY_KEYS = {
    holiday: "catHoliday",
    exam: "catExam",
    sports: "catSports",
    assembly: "catAssembly",
    other: "catOther"
  };

  function locale() {
    return getLang() === "zh" ? "zh-CN" : "en-GB";
  }

  function eventsForDate(date) {
    return events.filter(function (event) {
      return eventOccursOn(event, date);
    });
  }

  function categoryClass(event) {
    const category = String(event.category || "").toLowerCase();
    return ["holiday", "exam", "sports", "assembly"].includes(category)
      ? "cat-" + category
      : "cat-other";
  }

  function categoryLabel(event) {
    const category = String(event.category || "").toLowerCase();
    if (CATEGORY_KEYS[category]) {
      return t(CATEGORY_KEYS[category]);
    }
    return properCase(event.category);
  }

  function renderWeekdays() {
    const monday = new Date(2024, 0, 1);
    const formatter = new Intl.DateTimeFormat(locale(), { weekday: "short" });

    weekdaysEl.innerHTML = Array.from({ length: 7 }, function (_, index) {
      return "<span>" + escapeHtml(formatter.format(addDays(monday, index))) + "</span>";
    }).join("");
  }

  function renderGrid() {
    titleEl.textContent = new Intl.DateTimeFormat(locale(), {
      month: "long",
      year: "numeric"
    }).format(new Date(state.year, state.month, 1));

    const firstOfMonth = new Date(state.year, state.month, 1);
    const offset = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(state.year, state.month + 1, 0).getDate();
    const cells = [];

    for (let blank = 0; blank < offset; blank += 1) {
      cells.push('<span class="cal-empty" aria-hidden="true"></span>');
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(state.year, state.month, day);
      const iso = toISODate(date);
      const dayEvents = eventsForDate(date);
      const isToday = sameDay(date, today);
      const isSelected = iso === state.selected;
      const classes = ["cal-day"];

      if (isToday) {
        classes.push("is-today");
      }
      if (isSelected) {
        classes.push("is-selected");
      }
      if (dayEvents.length) {
        classes.push("has-events");
      }

      const label = formatDate(date);
      const count = dayEvents.length ? ", " + eventCountLabel(dayEvents.length) : "";
      const dots = dayEvents
        .slice(0, 3)
        .map(function (event) {
          return '<span class="dot ' + categoryClass(event) + '"></span>';
        })
        .join("");
      const more =
        dayEvents.length > 3
          ? '<span class="cal-more">+' + (dayEvents.length - 3) + "</span>"
          : "";

      cells.push(
        '<button type="button" class="' +
          classes.join(" ") +
          '" data-date="' +
          iso +
          '" aria-label="' +
          escapeHtml(label + count) +
          '" aria-pressed="' +
          isSelected +
          '"' +
          (isToday ? ' aria-current="date"' : "") +
          ">" +
          '<span class="cal-day-num">' +
          day +
          "</span>" +
          '<span class="cal-dots" aria-hidden="true">' +
          dots +
          more +
          "</span>" +
          "</button>"
      );
    }

    grid.innerHTML = cells.join("");
  }

  function eventItem(event) {
    const range = getEventRange(event);
    if (!range) {
      return "";
    }

    const title = L(event.title) || t("eventsTitle");
    const location = L(event.location);
    const description = L(event.description);
    const whenParts = [formatDateRange(range.start, range.end)];

    if (event.allDay) {
      whenParts.push(t("allDay"));
    } else if (event.startTime) {
      const startTime = formatTime(event.startTime);
      const endTime = formatTime(event.endTime);
      if (startTime) {
        whenParts.push(endTime ? startTime + " – " + endTime : startTime);
      }
    }

    const category = event.category
      ? '<span class="event-category ' +
        categoryClass(event) +
        '">' +
        escapeHtml(categoryLabel(event)) +
        "</span>"
      : "";

    return (
      '<article class="event-item">' +
      "<h3>" + escapeHtml(title) + category + "</h3>" +
      '<p class="event-meta"><span>' + escapeHtml(whenParts.join(" · ")) + "</span>" +
      (location ? "<span>" + escapeHtml(location) + "</span>" : "") +
      "</p>" +
      (description ? '<p class="event-desc">' + escapeHtml(description) + "</p>" : "") +
      "</article>"
    );
  }

  function renderDetail() {
    const selectedDate = parseLocalDate(state.selected);

    if (!selectedDate) {
      detailEl.innerHTML =
        "<h2>" + escapeHtml(t("eventDetails")) + "</h2>" +
        '<p class="muted">' + escapeHtml(t("selectDay")) + "</p>";
      return;
    }

    const dayEvents = eventsForDate(selectedDate);
    const heading = formatDate(selectedDate, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });

    let body;
    if (dayEvents.length) {
      body = dayEvents.map(eventItem).join("");
    } else {
      body = '<p class="muted">' + escapeHtml(t("noEventsOnDay")) + "</p>";
    }

    detailEl.innerHTML =
      "<h2>" + escapeHtml(t("eventDetails")) + "</h2>" +
      '<p class="detail-date">' + escapeHtml(heading) + "</p>" +
      body;
  }

  function render() {
    if (emptyEl) {
      emptyEl.hidden = events.length > 0;
    }
    renderWeekdays();
    renderGrid();
    renderDetail();
  }

  function shiftMonth(delta) {
    const next = new Date(state.year, state.month + delta, 1);
    state.year = next.getFullYear();
    state.month = next.getMonth();
    state.selected = null;
    render();
  }

  const prevButton = document.getElementById("cal-prev");
  const nextButton = document.getElementById("cal-next");
  const todayButton = document.getElementById("cal-today");

  if (prevButton) {
    prevButton.addEventListener("click", function () {
      shiftMonth(-1);
    });
  }

  if (nextButton) {
    nextButton.addEventListener("click", function () {
      shiftMonth(1);
    });
  }

  if (todayButton) {
    todayButton.addEventListener("click", function () {
      const now = startOfDay(new Date());
      state.year = now.getFullYear();
      state.month = now.getMonth();
      state.selected = toISODate(now);
      render();
    });
  }

  grid.addEventListener("click", function (event) {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const button = target.closest(".cal-day");
    if (!button) {
      return;
    }

    state.selected = button.dataset.date;
    renderGrid();
    renderDetail();

    const selected = grid.querySelector('.cal-day[data-date="' + state.selected + '"]');
    if (selected) {
      selected.focus();
    }
  });

  render();
  document.addEventListener("langchange", render);
})();

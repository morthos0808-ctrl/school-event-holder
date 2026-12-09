/*
  Small shared helpers. Loaded before i18n.js and the page scripts.
*/

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseLocalDate(value) {
  if (!value || typeof value !== "string") {
    return null;
  }

  const match = value.slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    const fallback = new Date(value);
    return isNaN(fallback.getTime()) ? null : fallback;
  }

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return isNaN(date.getTime()) ? null : date;
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date, days) {
  const next = startOfDay(date);
  next.setDate(next.getDate() + days);
  return next;
}

function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function sameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatDate(date, options) {
  const locale = getLang() === "zh" ? "zh-CN" : "en-GB";
  const defaults = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
  return new Intl.DateTimeFormat(locale, options || defaults).format(date);
}

function formatDateRange(start, end) {
  const options = { year: "numeric", month: "long", day: "numeric" };
  if (!end || sameDay(start, end)) {
    return formatDate(start, options);
  }
  return `${formatDate(start, options)} – ${formatDate(end, options)}`;
}

function formatTime(value) {
  if (!value || typeof value !== "string") {
    return "";
  }

  const match = value.match(/^(\d{1,2}):(\d{2})/);
  if (!match) {
    return value;
  }

  const date = new Date(2000, 0, 1, Number(match[1]), Number(match[2]));
  const locale = getLang() === "zh" ? "zh-CN" : "en-GB";
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(date);
}

function timeToMinutes(value) {
  if (!value) {
    return Number.MAX_SAFE_INTEGER;
  }
  const match = String(value).match(/^(\d{1,2}):(\d{2})/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : Number.MAX_SAFE_INTEGER;
}

function getEventRange(event) {
  const start = parseLocalDate(event && event.start);
  if (!start) {
    return null;
  }

  let end = parseLocalDate(event.end) || start;
  if (end < start) {
    end = start;
  }

  return { start, end };
}

function eventOccursOn(event, date) {
  const range = getEventRange(event);
  if (!range) {
    return false;
  }

  const day = startOfDay(date);
  return day >= startOfDay(range.start) && day <= startOfDay(range.end);
}

const EVENT_CATEGORY_KEYS = {
  holiday: "catHoliday",
  exam: "catExam",
  sports: "catSports",
  assembly: "catAssembly",
  other: "catOther"
};

function eventCategoryClass(event) {
  const category = String(event && event.category || "").toLowerCase();
  return ["holiday", "exam", "sports", "assembly"].includes(category)
    ? "cat-" + category
    : "cat-other";
}

function eventCategoryLabel(event) {
  const category = String(event && event.category || "").toLowerCase();
  if (EVENT_CATEGORY_KEYS[category]) {
    return t(EVENT_CATEGORY_KEYS[category]);
  }
  return properCase(event && event.category);
}

function formatEventWhen(event) {
  const range = getEventRange(event);
  if (!range) {
    return "";
  }

  const parts = [formatDateRange(range.start, range.end)];

  if (event.allDay) {
    parts.push(t("allDay"));
  } else if (event.startTime) {
    const start = formatTime(event.startTime);
    const end = formatTime(event.endTime);
    if (start) {
      parts.push(end ? start + " – " + end : start);
    }
  }

  return parts.join(" · ");
}

function properCase(value) {
  const text = String(value || "").trim();
  if (!text) {
    return "";
  }
  return text.charAt(0).toUpperCase() + text.slice(1);
}

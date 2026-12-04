/*
  School content
  --------------
  Add assemblies and events below. Both lists start empty; the commented
  examples show the exact shape of each entry. Uncomment an example, edit it,
  and the pages will update automatically.

  Dates use YYYY-MM-DD and are treated as local dates (not UTC).

  Text fields may be a plain string or { en: "...", zh: "..." }.

  Assembly fields
    date      YYYY-MM-DD
    time      optional 24-hour time, e.g. "08:00"
    location  room or place
    speaker   who is presenting
    topics    ordered list of { order, en, zh }

  Event fields
    title       event name
    start       YYYY-MM-DD
    end         YYYY-MM-DD (use the same date for a one-day event)
    allDay      true for an all-day event
    startTime   optional "09:00" when allDay is false
    endTime     optional "11:00" when allDay is false
    location    place
    description short description
    category    one of: holiday, exam, sports, assembly, other
*/

const SCHOOL_DATA = {
  assemblies: [
    // Example — uncomment by removing the leading "// " from each line.
    // {
    //   date: "2026-12-08",
    //   time: "08:00",
    //   location: { en: "Main Hall", zh: "礼堂" },
    //   speaker: { en: "Sample Speaker", zh: "示例讲者" },
    //   topics: [
    //     { order: 1, en: "Welcome and notices", zh: "欢迎与通知" },
    //     { order: 2, en: "This week's theme", zh: "本周主题" }
    //   ]
    // }
  ],

  events: [
    // Example — uncomment by removing the leading "// " from each line.
    // {
    //   title: { en: "Christmas", zh: "圣诞节" },
    //   start: "2026-12-25",
    //   end: "2026-12-25",
    //   allDay: true,
    //   location: { en: "School", zh: "学校" },
    //   description: {
    //     en: "Winter holiday celebration.",
    //     zh: "冬季假期庆祝活动。"
    //   },
    //   category: "holiday"
    // }
  ]
};

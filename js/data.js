/*
  School content
  --------------
  Add assemblies and events below. Both lists start empty; the commented
  examples show the exact shape of each entry. Uncomment an example, edit it,
  and the pages will update automatically.

  Dates use YYYY-MM-DD and are treated as local dates (not UTC).

  Text fields may be a plain string or { en: "...", zh: "..." }.

  Assembly fields
    date        YYYY-MM-DD
    time        optional 24-hour time, e.g. "08:00"
    location    room or place
    speaker     who is presenting
    topics      ordered list of { order, en, zh }
    attachments optional files, each { title, src }
                images (png/jpg/jpeg/webp/svg) show as posters;
                pdf/ppt/pptx/doc/docx show as document links

  Event fields
    id             optional stable key, e.g. "christmas-2026" (recommended;
                   admin-uploaded files are stored against this key)
    title          event name
    start          YYYY-MM-DD
    end            YYYY-MM-DD (use the same date for a one-day event)
    allDay         true for an all-day event
    startTime      optional "09:00" when allDay is false
    endTime        optional "11:00" when allDay is false
    location       place
    description    what the event is
    participation  how to take part
    audience       who the event is for
    contact        contact or more information
    contactEmail   optional email, shown as a mailto link
    contactPhone   optional phone, shown as a tel link
    attachments    optional files, each { title, src }
    category       one of: holiday, exam, sports, assembly, other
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
    //   ],
    //   attachments: [
    //     { title: { en: "Poster", zh: "海报" }, src: "assets/assemblies/poster.png" },
    //     { title: { en: "Slides", zh: "幻灯片" }, src: "assets/assemblies/slides.pptx" },
    //     { title: { en: "Handout", zh: "讲义" }, src: "assets/assemblies/handout.pdf" }
    //   ]
    // }
  ],

  events: [
    // Example — uncomment by removing the leading "// " from each line.
    // {
    //   id: "christmas-2026",
    //   title: { en: "Christmas", zh: "圣诞节" },
    //   start: "2026-12-25",
    //   end: "2026-12-25",
    //   allDay: true,
    //   location: { en: "School", zh: "学校" },
    //   description: {
    //     en: "Winter holiday celebration.",
    //     zh: "冬季假期庆祝活动。"
    //   },
    //   participation: {
    //     en: "Open to all students and families.",
    //     zh: "欢迎所有学生和家长参加。"
    //   },
    //   audience: { en: "Students and families", zh: "学生与家长" },
    //   contact: { en: "School office", zh: "校务处" },
    //   contactEmail: "office@example.com",
    //   contactPhone: "+1 555 0100",
    //   attachments: [
    //     { title: { en: "Poster", zh: "海报" }, src: "assets/events/poster.jpg" },
    //     { title: { en: "Programme", zh: "活动流程" }, src: "assets/events/programme.pdf" }
    //   ],
    //   category: "holiday"
    // }
  ]
};

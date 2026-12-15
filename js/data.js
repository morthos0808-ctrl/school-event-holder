/*
  School content
  --------------
  Add assemblies and events below.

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
    id             optional stable key, e.g. "christmas-2026"
    title          event name
    start          YYYY-MM-DD
    end            YYYY-MM-DD (use the same date for a one-day event)
    allDay         true for an all-day event
    startTime      optional "09:00" when allDay is false
    endTime        optional "11:00" when allDay is false
    location       place
    description    what the event is
    participation  how to take part
    poster         optional { src, alt } image shown above event details
    category       one of: holiday, exam, sports, assembly, other
    secretSanta    true to show the Secret Santa sign-up & draw
*/

const SCHOOL_DATA = {
  assemblies: [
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
    //     { title: { en: "Poster", zh: "海报" }, src: "assets/assemblies/poster.png" }
    //   ]
    // }
  ],

  events: [
    {
      id: "christmas-2026",
      title: { en: "Christmas Event", zh: "圣诞活动" },
      start: "2026-12-21",
      end: "2026-12-21",
      allDay: true,
      location: { en: "Room 407", zh: "407教室" },
      description: {
        en: "A Christmas event with festive activities and a Secret Santa gift exchange.",
        zh: "一场包含节日活动和神秘圣诞老人礼物交换的圣诞活动。"
      },
      participation: {
        en: "Sign up below with your name, class, and a wish for your gift. After everyone joins, we will randomly draw Secret Santa matches so each person gives a gift to one other person. No one gets themselves, and no one is repeated.",
        zh: "在下方填写你的姓名、班级和礼物心愿完成报名。所有人报名后，我们将随机抽取神秘圣诞老人配对，让每个人为另一位同学准备礼物。不会抽到自己，也不会重复。"
      },
      poster: {
        src: "assets/events/eventposter.jpg",
        alt: { en: "Christmas event poster", zh: "圣诞活动海报" }
      },
      category: "holiday",
      secretSanta: true
    }
  ]
};

/*
  Bilingual interface strings (English / Simplified Chinese).
  The selected language is stored in localStorage under LANG_KEY.
*/

const LANG_KEY = "school-event-holder-lang";
const SUPPORTED_LANGS = ["en", "zh"];

const I18N = {
  en: {
    skipToContent: "Skip to content",
    primaryNav: "Primary navigation",
    navHome: "Home",
    navAssemblies: "Assemblies",
    navEvents: "Events",
    langToggle: "中文",

    eyebrow: "Assemblies & events",
    homeTitle: "School assemblies and events, in one place.",
    homeLead: "Check the weekly assembly schedule and keep track of upcoming school events.",
    homeAssembliesCardTitle: "Assemblies",
    homeAssembliesCardText: "See the weekly assembly sequence — when, who, and the topics covered.",
    homeAssembliesCardCta: "View assemblies",
    homeEventsCardTitle: "Events",
    homeEventsCardText: "Browse upcoming events and open any one for full details.",
    homeEventsCardCta: "View events",

    assembliesTitle: "Assemblies",
    assembliesLead: "Weekly assemblies in order. The next assembly is highlighted.",
    nextAssembly: "Next assembly",
    upcomingAssemblies: "Upcoming assemblies",
    pastAssemblies: "Past assemblies",
    assemblyNumber: "Assembly",
    when: "When",
    who: "Who",
    where: "Where",
    topics: "Topics",
    materials: "Materials",
    remove: "Remove",
    uploadFiles: "Upload files",
    uploadTitle: "Add posters or documents",
    uploadHint: "On phone or computer: tap the upload button, or drag and drop files here.",
    uploadTypes: "Images, PDF, Word, or PowerPoint",
    uploadNote: "Saved in this browser only.",
    uploadInProgress: "Uploading…",
    uploadFailed: "Upload failed. Please try again.",
    uploadUnsupported: "Unsupported file type. Use an image or a PDF, Word, or PowerPoint document.",
    noUpcoming: "No upcoming assemblies.",
    noAssembliesTitle: "No assemblies scheduled yet",
    noAssembliesText: "Add your first assembly to the data file.",

    eventsTitle: "Events",
    eventsLead: "Upcoming school events. Open any event to see details.",
    eventDetails: "Event details",
    viewEventDetails: "View details",
    backToEvents: "Back to events",
    description: "Description",
    whatIsIt: "What",
    audience: "Who it's for",
    howToParticipate: "How to participate",
    contact: "Contact",
    posters: "Posters",
    documents: "Documents",
    eventPoster: "Event poster",
    noPoster: "No poster yet.",
    secretSantaTitle: "Secret Santa sign-up",
    secretSantaHint: "Sign in with a nickname, then add your name, class, and wish. After 26 people join, draw random matches so each person gifts one other person.",
    yourName: "Your name",
    yourClass: "Class",
    yourWish: "What I want",
    joinSecretSanta: "Join",
    drawSecretSanta: "Draw Secret Santa",
    participants: "Participants",
    noParticipants: "No one has joined yet.",
    assignments: "Secret Santa assignments",
    noAssignments: "No draw yet. Add participants, then draw.",
    santaGiver: "Giver",
    santaReceiver: "Gives a gift to",
    santaWish: "Wish",
    santaNeedMore: "Add at least 2 participants to draw.",
    santaNeedExact: "Secret Santa draw unlocks when at least {count} students have joined.",
    santaDuplicate: "This name is already on the list.",
    santaAlreadyJoined: "You have already joined on this device.",
    santaNotPossible: "Could not make a draw with no one getting themselves. Try again.",
    santaSaved: "You're on the list!",
    santaLocalNote: "Visible across devices. You can only delete your own entry on this device.",
    nickname: "Nickname",
    nicknamePlaceholder: "Choose a nickname",
    nicknameHint: "Create a nickname to use this site on this device. Only you can delete your own entries here.",
    nicknameRequired: "Please enter a nickname first.",
    needAccount: "Please create your nickname on the home page before joining.",
    goToSignIn: "Go to sign-in",
    goToEvents: "Go to events",
    goToHome: "Go to home",
    accountEyebrow: "Account",
    accountTitle: "Create your nickname",
    accountWelcomeBack: "Welcome back",
    accountLead: "Sign in with a nickname first. After that you can enter the home, events, and assemblies pages.",
    continueToSite: "Continue",
    saveNickname: "Save nickname",
    accountNote: "Saved only on this device. You can only delete your own Secret Santa / pastry entries from this device.",
    signedInAs: "Signed in as",
    deleteMyEntry: "Delete mine",
    entryDeleted: "Your entry was deleted.",
    pastryTitle: "Pastry bring list",
    pastryHint: "Write your name and which pastry you will bring.",
    yourPastry: "Pastry to bring",
    joinPastry: "Add my pastry",
    pastryBank: "Pastry bank",
    noPastries: "No pastries yet.",
    pastryDuplicate: "This name is already on the pastry list.",
    pastrySaved: "Pastry added!",
    allDay: "All day",
    noEventsTitle: "No events yet",
    noEventsText: "Add your first event to the data file.",
    noEventInfoTitle: "No event information",
    noEventInfoText: "There are no events yet, so there is no information to show.",

    catHoliday: "Holiday",
    catExam: "Exam",
    catSports: "Sports",
    catAssembly: "Assembly",
    catOther: "Event",

    footerNote: "Assemblies and events information.",
    footerRights: "All rights reserved."
  },

  zh: {
    skipToContent: "跳到主要内容",
    primaryNav: "主导航",
    navHome: "首页",
    navAssemblies: "集会",
    navEvents: "活动",
    langToggle: "EN",

    eyebrow: "集会与活动",
    homeTitle: "校园集会与活动，一处查看。",
    homeLead: "查看每周集会安排，及时了解即将举行的学校活动。",
    homeAssembliesCardTitle: "集会",
    homeAssembliesCardText: "查看每周集会的顺序——时间、主讲人与主题。",
    homeAssembliesCardCta: "查看集会",
    homeEventsCardTitle: "活动",
    homeEventsCardText: "浏览即将举行的活动，点击任意活动查看完整详情。",
    homeEventsCardCta: "查看活动",

    assembliesTitle: "集会",
    assembliesLead: "每周集会按顺序排列，下一次集会会突出显示。",
    nextAssembly: "下一次集会",
    upcomingAssemblies: "即将举行",
    pastAssemblies: "已结束",
    assemblyNumber: "集会",
    when: "时间",
    who: "主讲人",
    where: "地点",
    topics: "主题",
    materials: "资料",
    remove: "移除",
    uploadFiles: "上传文件",
    uploadTitle: "添加海报或文件",
    uploadHint: "手机或电脑均可：点击上传按钮选择文件，也可拖放文件到此处。",
    uploadTypes: "图片、PDF、Word 或 PowerPoint",
    uploadNote: "仅保存在此浏览器中。",
    uploadInProgress: "正在上传…",
    uploadFailed: "上传失败，请重试。",
    uploadUnsupported: "不支持的文件类型。请使用图片或 PDF、Word、PowerPoint 文档。",
    noUpcoming: "暂无即将举行的集会。",
    noAssembliesTitle: "暂无集会安排",
    noAssembliesText: "在数据文件中添加第一场集会。",

    eventsTitle: "活动",
    eventsLead: "即将举行的学校活动。点击任意活动查看详情。",
    eventDetails: "活动详情",
    viewEventDetails: "查看详情",
    backToEvents: "返回活动",
    description: "说明",
    whatIsIt: "活动内容",
    audience: "适合对象",
    howToParticipate: "参与方式",
    contact: "联系方式",
    posters: "海报",
    documents: "文件",
    eventPoster: "活动海报",
    noPoster: "暂无海报。",
    secretSantaTitle: "神秘圣诞老人报名",
    secretSantaHint: "先用昵称登录，再填写姓名、班级和礼物心愿。满 26 人后才能随机抽签，每个人会抽到另一位送礼对象。",
    yourName: "姓名",
    yourClass: "班级",
    yourWish: "我想要的礼物",
    joinSecretSanta: "报名",
    drawSecretSanta: "随机抽签",
    participants: "报名名单",
    noParticipants: "还没有人报名。",
    assignments: "抽签结果",
    noAssignments: "还未抽签。请先报名，然后开始抽签。",
    santaGiver: "送礼人",
    santaReceiver: "送给",
    santaWish: "心愿",
    santaNeedMore: "至少需要 2 人才能抽签。",
    santaNeedExact: "至少需要 {count} 名学生报名后才能开始抽签。",
    santaDuplicate: "这个名字已经在名单里了。",
    santaAlreadyJoined: "你已在此设备报名过了。",
    santaNotPossible: "未能生成不抽到自己的配对，请重试。",
    santaSaved: "报名成功！",
    santaLocalNote: "可跨设备查看。你只能在本设备删除自己的条目。",
    nickname: "昵称",
    nicknamePlaceholder: "输入一个昵称",
    nicknameHint: "在本设备创建昵称后使用。只有你可以删除自己在本设备提交的条目。",
    nicknameRequired: "请先填写昵称。",
    needAccount: "请先在首页创建昵称后再报名。",
    goToSignIn: "去登录",
    goToEvents: "进入活动",
    goToHome: "进入首页",
    accountEyebrow: "账号",
    accountTitle: "创建昵称",
    accountWelcomeBack: "欢迎回来",
    accountLead: "请先用昵称登录，之后才能进入首页、活动和集会页面。",
    continueToSite: "继续",
    saveNickname: "保存昵称",
    accountNote: "仅保存在本设备。你只能在本设备删除自己提交的神秘圣诞老人/甜点条目。",
    signedInAs: "当前登录",
    deleteMyEntry: "删除我的",
    entryDeleted: "已删除你的条目。",
    pastryTitle: "带甜点报名",
    pastryHint: "填写你的姓名和你要带的甜点/糕点。",
    yourPastry: "要带的甜点",
    joinPastry: "提交甜点",
    pastryBank: "甜点名单",
    noPastries: "还没有人登记甜点。",
    pastryDuplicate: "这个名字已经在甜点名单里了。",
    pastrySaved: "已登记！",
    allDay: "全天",
    noEventsTitle: "暂无活动",
    noEventsText: "在数据文件中添加第一个活动。",
    noEventInfoTitle: "暂无活动信息",
    noEventInfoText: "当前还没有活动，因此暂无可显示的信息。",

    catHoliday: "假期",
    catExam: "考试",
    catSports: "体育",
    catAssembly: "集会",
    catOther: "活动",

    footerNote: "集会与活动信息。",
    footerRights: "保留所有权利。"
  }
};

function getLang() {
  let stored = null;

  try {
    stored = localStorage.getItem(LANG_KEY);
  } catch (error) {
    stored = null;
  }

  if (!SUPPORTED_LANGS.includes(stored)) {
    const fallback = SCHOOL_CONFIG && SCHOOL_CONFIG.defaultLang;
    stored = SUPPORTED_LANGS.includes(fallback) ? fallback : "en";
  }

  return stored;
}

function setLang(lang) {
  const next = SUPPORTED_LANGS.includes(lang) ? lang : "en";

  try {
    localStorage.setItem(LANG_KEY, next);
  } catch (error) {
    /* localStorage may be unavailable in private or file:// contexts. */
  }

  document.documentElement.lang = next === "zh" ? "zh-CN" : "en";
  return next;
}

function t(key, vars) {
  const dict = I18N[getLang()] || I18N.en;
  let value = dict[key];

  if (value == null) {
    value = I18N.en[key];
  }
  if (value == null) {
    value = key;
  }

  if (vars) {
    Object.keys(vars).forEach(function (name) {
      value = value.split("{" + name + "}").join(String(vars[name]));
    });
  }

  return value;
}

function L(value) {
  if (value == null) {
    return "";
  }
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "object") {
    const lang = getLang();
    if (value[lang] != null) {
      return String(value[lang]);
    }
    if (value.en != null) {
      return String(value.en);
    }
    return "";
  }
  return String(value);
}

function applyI18n(root) {
  const scope = root || document;

  scope.querySelectorAll("[data-i18n]").forEach(function (el) {
    el.textContent = t(el.getAttribute("data-i18n"));
  });

  scope.querySelectorAll("[data-i18n-aria-label]").forEach(function (el) {
    el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria-label")));
  });
}

function eventCountLabel(count) {
  if (getLang() === "zh") {
    return `${count} 个活动`;
  }
  return `${count} event${count === 1 ? "" : "s"}`;
}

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
    uploadPosters: "Upload posters",
    uploadDocuments: "Upload documents",
    uploadNote: "Saved in this browser only.",
    uploadInProgress: "Uploading…",
    uploadFailed: "Upload failed. Please try again.",
    uploadUnsupported: "Unsupported file type. Use an image or a PDF, Word, or PowerPoint document.",
    adminOnly: "Admins only",
    noUpcoming: "No upcoming assemblies.",
    noAssembliesTitle: "No assemblies scheduled yet",
    noAssembliesText: "Add your first assembly to the data file.",

    eventsTitle: "Events",
    eventsLead: "Upcoming school events. Open any event to see details.",
    eventDetails: "Event details",
    viewEventDetails: "View details",
    backToEvents: "Back to events",
    description: "Description",
    whatIsIt: "What is it",
    audience: "Who it's for",
    howToParticipate: "How to participate",
    contact: "Contact",
    posters: "Posters",
    documents: "Documents",
    allDay: "All day",
    noEventsTitle: "No events yet",
    noEventsText: "Add your first event to the data file.",
    noEventInfoTitle: "No event information",
    noEventInfoText: "There are no events yet, so there is no information to show.",

    adminTitle: "Admin",
    adminLead: "Sign in to manage event files. Visitors can view files without signing in.",
    adminSignIn: "Sign in",
    adminSignOut: "Sign out",
    adminEmail: "Email",
    adminPassword: "Password",
    adminLoginFailed: "Sign in failed. Check your email and password.",
    adminSignedIn: "Signed in as",
    adminGoEvents: "Go to events",
    adminNotConfigured: "Uploads are not configured yet. Add your Supabase URL and anon key in js/config.js.",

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
    uploadPosters: "上传海报",
    uploadDocuments: "上传文件",
    uploadNote: "仅保存在此浏览器中。",
    uploadInProgress: "正在上传…",
    uploadFailed: "上传失败，请重试。",
    uploadUnsupported: "不支持的文件类型。请使用图片或 PDF、Word、PowerPoint 文档。",
    adminOnly: "仅管理员",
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
    allDay: "全天",
    noEventsTitle: "暂无活动",
    noEventsText: "在数据文件中添加第一个活动。",
    noEventInfoTitle: "暂无活动信息",
    noEventInfoText: "当前还没有活动，因此暂无可显示的信息。",

    adminTitle: "管理员",
    adminLead: "登录后可管理活动文件。访客无需登录即可查看文件。",
    adminSignIn: "登录",
    adminSignOut: "退出登录",
    adminEmail: "邮箱",
    adminPassword: "密码",
    adminLoginFailed: "登录失败，请检查邮箱和密码。",
    adminSignedIn: "已登录：",
    adminGoEvents: "前往活动",
    adminNotConfigured: "尚未配置上传功能。请在 js/config.js 中填写 Supabase URL 和 anon key。",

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

/*
  Events page: a chronological list of events. Each event links to its own
  detail page (event.html). The When / Where / What / How sections below the
  list accept uploads even when no events exist yet.
*/

(function () {
  const root = document.getElementById("events-root");
  if (!root) {
    return;
  }

  const GENERAL_EVENT = "__general__";
  const ALLOWED_EXTENSIONS = [
    "png",
    "jpg",
    "jpeg",
    "webp",
    "svg",
    "gif",
    "pdf",
    "ppt",
    "pptx",
    "doc",
    "docx"
  ];
  const FILE_ACCEPT = ALLOWED_EXTENSIONS.map(function (ext) {
    return "." + ext;
  }).join(",");

  const SECTIONS = [
    { key: "when", label: "when" },
    { key: "where", label: "where" },
    { key: "what", label: "whatIsIt" },
    { key: "how", label: "howToParticipate" }
  ];

  const ICON_CALENDAR =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="3" y="4" width="18" height="18" rx="2"></rect>' +
    '<line x1="16" y1="2" x2="16" y2="6"></line>' +
    '<line x1="8" y1="2" x2="8" y2="6"></line>' +
    '<line x1="3" y1="10" x2="21" y2="10"></line>' +
    "</svg>";

  const ICON_UPLOAD =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>' +
    '<polyline points="17 8 12 3 7 8"></polyline>' +
    '<line x1="12" y1="3" x2="12" y2="15"></line>' +
    "</svg>";

  let renderToken = 0;
  let activeUrls = [];
  const statusByKey = {};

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

  function newId() {
    return (
      "e-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10)
    );
  }

  function isImageUpload(record) {
    return (
      String(record.type || "").indexOf("image/") === 0 ||
      isImageFile(record.name)
    );
  }

  function uploadItems(records) {
    return (records || []).map(function (record) {
      const image = isImageUpload(record);
      const src =
        typeof URL !== "undefined" && URL.createObjectURL && record.blob
          ? URL.createObjectURL(record.blob)
          : "";

      if (src) {
        activeUrls.push(src);
      }

      return {
        title: record.name,
        src: src,
        alt: record.name,
        isImage: image,
        ext: fileExtension(record.name) || "FILE",
        removeId: record.id,
        downloadName: image ? "" : record.name
      };
    });
  }

  function statusKey(section) {
    return GENERAL_EVENT + "|" + section;
  }

  function uploadBox(section) {
    const status = statusByKey[statusKey(section)];

    return (
      '<div class="upload-box" data-event="' + GENERAL_EVENT +
      '" data-section="' + section + '">' +
      '<div class="upload-icon" aria-hidden="true">' + ICON_UPLOAD + "</div>" +
      '<div class="upload-text">' +
      '<p class="upload-title">' + escapeHtml(t("uploadTitle")) + "</p>" +
      '<p class="upload-hint">' + escapeHtml(t("uploadHint")) + "</p>" +
      '<p class="upload-note">' + escapeHtml(t("uploadTypes")) + " · " +
      escapeHtml(t("uploadNote")) + "</p>" +
      "</div>" +
      '<input type="file" class="upload-input" accept="' + FILE_ACCEPT +
      '" multiple hidden>' +
      '<button type="button" class="btn btn-primary upload-trigger">' +
      escapeHtml(t("uploadFiles")) + "</button>" +
      (status
        ? '<p class="upload-status is-error" role="status">' +
          escapeHtml(status) + "</p>"
        : "") +
      "</div>"
    );
  }

  function sectionBlock(sectionKey, labelKey, uploads) {
    return (
      '<section class="event-section" data-section="' + sectionKey + '">' +
      "<h3>" + escapeHtml(t(labelKey)) + "</h3>" +
      '<div class="section-materials">' +
      renderAttachmentGroups(uploadItems(uploads)) +
      uploadBox(sectionKey) +
      "</div>" +
      "</section>"
    );
  }

  function generalSections(uploads) {
    return (
      '<div class="events-general">' +
      SECTIONS.map(function (section) {
        const list = (uploads || []).filter(function (record) {
          return record.section === section.key;
        });
        return sectionBlock(section.key, section.label, list);
      }).join("") +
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

  async function render() {
    const token = ++renderToken;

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

    let uploads = [];
    try {
      uploads = await listEventUploads();
    } catch (error) {
      uploads = [];
    }

    if (token !== renderToken) {
      return;
    }

    const previousUrls = activeUrls;
    activeUrls = [];

    const general = uploads.filter(function (record) {
      return String(record.event) === GENERAL_EVENT;
    });

    if (!events.length) {
      root.innerHTML = emptyState() + generalSections(general);
    } else {
      root.innerHTML =
        '<div class="event-list">' +
        events
          .map(function (item) {
            return card(item);
          })
          .join("") +
        "</div>" +
        generalSections(general);
    }

    previousUrls.forEach(function (url) {
      URL.revokeObjectURL(url);
    });
  }

  function setStatus(key, message) {
    if (message) {
      statusByKey[key] = message;
    } else {
      delete statusByKey[key];
    }
    render();
  }

  function handleFiles(section, fileList) {
    const files = Array.prototype.slice.call(fileList || []);
    const key = statusKey(section);

    const accepted = files.filter(function (file) {
      return ALLOWED_EXTENSIONS.includes(fileExtension(file.name));
    });

    if (!accepted.length) {
      setStatus(key, t("uploadUnsupported"));
      return;
    }

    const records = accepted.map(function (file) {
      return {
        id: newId(),
        event: GENERAL_EVENT,
        section: section,
        name: file.name,
        type: file.type || "",
        size: file.size,
        added: Date.now(),
        blob: file
      };
    });

    addEventUploads(records)
      .then(function () {
        setStatus(key, "");
      })
      .catch(function () {
        setStatus(key, t("uploadFailed"));
      });
  }

  function boxFromTarget(target) {
    return target instanceof Element ? target.closest(".upload-box") : null;
  }

  root.addEventListener("click", function (event) {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const remove = target.closest(".remove-attachment");
    if (remove) {
      const id = remove.getAttribute("data-remove-id");
      if (id) {
        deleteEventUpload(id)
          .then(function () {
            render();
          })
          .catch(function () {
            /* Ignore delete failures. */
          });
      }
      return;
    }

    const trigger = target.closest(".upload-trigger");
    if (trigger) {
      const box = boxFromTarget(trigger);
      const input = box ? box.querySelector(".upload-input") : null;
      if (input) {
        input.click();
      }
    }
  });

  root.addEventListener("change", function (event) {
    const target = event.target;
    if (!(target instanceof Element) || !target.classList.contains("upload-input")) {
      return;
    }

    const box = boxFromTarget(target);
    if (!box) {
      return;
    }

    const section = box.getAttribute("data-section");
    const files = Array.prototype.slice.call(target.files || []);
    target.value = "";
    if (section) {
      handleFiles(section, files);
    }
  });

  root.addEventListener("dragover", function (event) {
    const box = boxFromTarget(event.target);
    if (!box) {
      return;
    }
    event.preventDefault();
    box.classList.add("is-dragover");
  });

  root.addEventListener("dragleave", function (event) {
    const box = boxFromTarget(event.target);
    if (box && !box.contains(event.relatedTarget)) {
      box.classList.remove("is-dragover");
    }
  });

  root.addEventListener("drop", function (event) {
    const box = boxFromTarget(event.target);
    if (!box) {
      return;
    }
    event.preventDefault();
    box.classList.remove("is-dragover");

    const section = box.getAttribute("data-section");
    const files = event.dataTransfer
      ? Array.prototype.slice.call(event.dataTransfer.files || [])
      : [];
    if (section && files.length) {
      handleFiles(section, files);
    }
  });

  render();
  document.addEventListener("langchange", render);
})();

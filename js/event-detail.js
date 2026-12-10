/*
  Event detail page: shows a single event looked up by its index in
  SCHOOL_DATA.events (event.html?id=<index>).

  The When / Where / What / How sections each have their own file uploads.
  Uploads are stored in IndexedDB for this browser only (like assemblies).
*/

(function () {
  const root = document.getElementById("event-detail-root");
  if (!root) {
    return;
  }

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

  const SECTIONS = [
    { key: "when", label: "when" },
    { key: "where", label: "where" },
    { key: "what", label: "whatIsIt" },
    { key: "how", label: "howToParticipate" }
  ];

  let renderToken = 0;
  let activeUrls = [];
  const statusByKey = {};

  function paramId() {
    try {
      return new URLSearchParams(window.location.search).get("id");
    } catch (error) {
      return null;
    }
  }

  function findEvent() {
    const events = SCHOOL_DATA.events || [];
    const id = paramId();

    if (id == null || id === "") {
      return null;
    }

    const index = Number(id);
    if (!Number.isInteger(index) || index < 0 || index >= events.length) {
      return null;
    }

    const event = events[index];
    if (!getEventRange(event)) {
      return null;
    }

    return event;
  }

  function newId() {
    return (
      "e-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10)
    );
  }

  function statusKey(eventId, section) {
    return eventId + "|" + section;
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

  function uploadsFor(all, eventId, section) {
    return (all || []).filter(function (record) {
      return String(record.event) === eventId && record.section === section;
    });
  }

  function backLink() {
    return (
      '<a class="back-link" href="events.html">' +
      "&larr; " + escapeHtml(t("backToEvents")) +
      "</a>"
    );
  }

  function emptyState() {
    return (
      backLink() +
      '<div class="empty-state">' +
      ICON_CALENDAR +
      "<h2>" + escapeHtml(t("noEventInfoTitle")) + "</h2>" +
      "<p>" + escapeHtml(t("noEventInfoText")) + "</p>" +
      "</div>"
    );
  }

  function plainSection(labelKey, inner) {
    if (!inner) {
      return "";
    }

    return (
      '<section class="event-section">' +
      "<h3>" + escapeHtml(t(labelKey)) + "</h3>" +
      inner +
      "</section>"
    );
  }

  function uploadBox(eventId, section) {
    const status = statusByKey[statusKey(eventId, section)];

    return (
      '<div class="upload-box" data-event="' + escapeHtml(eventId) +
      '" data-section="' + escapeHtml(section) + '">' +
      '<div class="upload-icon" aria-hidden="true">' + ICON_UPLOAD + "</div>" +
      '<div class="upload-text">' +
      '<p class="upload-title">' + escapeHtml(t("uploadTitle")) + "</p>" +
      '<p class="upload-hint">' + escapeHtml(t("uploadHint")) + "</p>" +
      '<p class="upload-note">' + escapeHtml(t("uploadTypes")) + " · " +
      escapeHtml(t("uploadNote")) + "</p>" +
      "</div>" +
      '<input type="file" class="upload-input" accept="' + FILE_ACCEPT + '" multiple hidden>' +
      '<button type="button" class="btn btn-primary upload-trigger">' +
      escapeHtml(t("uploadFiles")) + "</button>" +
      (status
        ? '<p class="upload-status is-error" role="status">' +
          escapeHtml(status) + "</p>"
        : "") +
      "</div>"
    );
  }

  function eventSection(eventId, sectionKey, labelKey, content, uploads) {
    return (
      '<section class="event-section" data-section="' + sectionKey + '">' +
      "<h3>" + escapeHtml(t(labelKey)) + "</h3>" +
      (content || "") +
      '<div class="section-materials">' +
      renderAttachmentGroups(uploadItems(uploads)) +
      uploadBox(eventId, sectionKey) +
      "</div>" +
      "</section>"
    );
  }

  function contactHtml(event) {
    const parts = [];
    const text = L(event.contact);

    if (text) {
      parts.push("<span>" + escapeHtml(text) + "</span>");
    }
    if (event.contactEmail) {
      const email = String(event.contactEmail).trim();
      parts.push(
        '<a href="mailto:' + escapeHtml(email) + '">' + escapeHtml(email) + "</a>"
      );
    }
    if (event.contactPhone) {
      const phone = String(event.contactPhone).trim();
      const tel = phone.replace(/[^\d+]/g, "");
      parts.push(
        '<a href="tel:' + escapeHtml(tel) + '">' + escapeHtml(phone) + "</a>"
      );
    }

    return parts.length ? '<p class="contact-line">' + parts.join("") + "</p>" : "";
  }

  function detail(event, allUploads) {
    const title = L(event.title) || t("eventsTitle");
    const location = L(event.location);
    const description = L(event.description);
    const audience = L(event.audience);
    const participation = L(event.participation);
    const eventId = eventKey(event);

    const category = event.category
      ? '<span class="event-category ' +
        eventCategoryClass(event) +
        '">' +
        escapeHtml(eventCategoryLabel(event)) +
        "</span>"
      : "";

    const contents = {
      when: "<p>" + escapeHtml(formatEventWhen(event)) + "</p>",
      where: "<p>" + escapeHtml(location || "—") + "</p>",
      what: description ? "<p>" + escapeHtml(description) + "</p>" : "",
      how: participation ? "<p>" + escapeHtml(participation) + "</p>" : ""
    };

    const sectionHtml = SECTIONS.map(function (section) {
      return eventSection(
        eventId,
        section.key,
        section.label,
        contents[section.key],
        uploadsFor(allUploads, eventId, section.key)
      );
    }).join("");

    const staticAttachments = renderAttachments(event.attachments);

    return (
      backLink() +
      '<article class="event-detail-view">' +
      '<div class="event-detail-head">' +
      "<h2>" + escapeHtml(title) + category + "</h2>" +
      "</div>" +
      sectionHtml +
      plainSection("audience", audience ? "<p>" + escapeHtml(audience) + "</p>" : "") +
      plainSection("contact", contactHtml(event)) +
      (staticAttachments
        ? plainSection("materials", staticAttachments)
        : "") +
      "</article>"
    );
  }

  async function render() {
    const token = ++renderToken;
    const event = findEvent();

    if (!event) {
      root.innerHTML = emptyState();
      return;
    }

    const eventId = eventKey(event);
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

    root.innerHTML = detail(event, uploads);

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

  function handleFiles(eventId, section, fileList) {
    const files = Array.prototype.slice.call(fileList || []);
    const key = statusKey(eventId, section);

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
        event: eventId,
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

    const eventId = box.getAttribute("data-event");
    const section = box.getAttribute("data-section");
    const files = Array.prototype.slice.call(target.files || []);
    target.value = "";
    if (eventId && section) {
      handleFiles(eventId, section, files);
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

    const eventId = box.getAttribute("data-event");
    const section = box.getAttribute("data-section");
    const files = event.dataTransfer
      ? Array.prototype.slice.call(event.dataTransfer.files || [])
      : [];
    if (eventId && section && files.length) {
      handleFiles(eventId, section, files);
    }
  });

  render();
  document.addEventListener("langchange", render);
})();

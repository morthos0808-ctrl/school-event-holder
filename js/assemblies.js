/*
  Assemblies page: a numbered, chronological list of weekly assemblies.
  Visitors can attach their own posters/documents; uploads are stored in
  IndexedDB for this browser only.
*/

(function () {
  const root = document.getElementById("assemblies-root");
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

  const ICON_PEOPLE =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>' +
    '<circle cx="9" cy="7" r="4"></circle>' +
    '<path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>' +
    '<path d="M16 3.13a4 4 0 0 1 0 7.75"></path>' +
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

  function generalSection(uploads) {
    return (
      '<section class="materials general-materials" aria-label="' +
      escapeHtml(t("materials")) + '">' +
      '<h2 class="section-title">' + escapeHtml(t("materials")) + "</h2>" +
      renderAttachmentGroups(uploadItems(uploads)) +
      uploadBox("general") +
      "</section>"
    );
  }

  function newId() {
    return (
      "u-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10)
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

  function uploadBox(key) {
    const status = statusByKey[key];

    return (
      '<div class="upload-box" data-assembly="' + key + '">' +
      '<div class="upload-icon" aria-hidden="true">' + ICON_UPLOAD + "</div>" +
      '<div class="upload-text">' +
      '<p class="upload-title">' + escapeHtml(t("uploadTitle")) + "</p>" +
      '<p class="upload-hint">' + escapeHtml(t("uploadHint")) + "</p>" +
      '<p class="upload-note">' + escapeHtml(t("uploadTypes")) + " " +
      escapeHtml(t("uploadNote")) + "</p>" +
      "</div>" +
      '<input type="file" class="upload-input" data-assembly="' + key +
      '" accept="' + FILE_ACCEPT + '" multiple hidden>' +
      '<div class="upload-actions"><div class="upload-action">' +
      '<span class="upload-action-label">' + escapeHtml(t("materials")) + "</span>" +
      '<button type="button" class="btn btn-primary upload-trigger" data-assembly="' +
      key + '">' + escapeHtml(t("uploadFiles")) + "</button>" +
      "</div></div>" +
      (status
        ? '<p class="upload-status is-error" role="status">' + escapeHtml(status) + "</p>"
        : "") +
      "</div>"
    );
  }

  function card(item, isNext, uploads) {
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

    const attachments = (Array.isArray(item.attachments) ? item.attachments : [])
      .concat(uploadItems(uploads));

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
      '<section class="materials" aria-label="' + escapeHtml(t("materials")) + '">' +
      '<h4 class="materials-title">' + escapeHtml(t("materials")) + "</h4>" +
      renderAttachmentGroups(attachments) +
      uploadBox(item._key) +
      "</section>" +
      "</div>" +
      "</article>"
    );
  }

  function groupUploads(records) {
    const grouped = {};

    records.forEach(function (record) {
      const key = String(record.assembly);
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(record);
    });

    return grouped;
  }

  async function render() {
    const token = ++renderToken;

    const assemblies = (SCHOOL_DATA.assemblies || [])
      .map(function (item, index) {
        return Object.assign({}, item, {
          _date: parseLocalDate(item.date),
          _key: String(index)
        });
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

    let uploads = [];
    try {
      uploads = await listUploads();
    } catch (error) {
      uploads = [];
    }

    if (token !== renderToken) {
      return;
    }

    const previousUrls = activeUrls;
    activeUrls = [];

    const uploadsByKey = groupUploads(uploads);

    if (!assemblies.length) {
      root.innerHTML =
        emptyState() + generalSection(uploadsByKey["general"] || []);
      previousUrls.forEach(function (url) {
        URL.revokeObjectURL(url);
      });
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

    function uploadsFor(item) {
      return uploadsByKey[item._key] || [];
    }

    let html = '<div class="assemblies">';

    if (next) {
      html += section(
        t("nextAssembly"),
        card(next, true, uploadsFor(next)),
        "next-assemblies-title"
      );
    }

    if (upcoming.length) {
      html += section(
        t("upcomingAssemblies"),
        '<div class="assembly-list">' +
          upcoming
            .map(function (item) {
              return card(item, false, uploadsFor(item));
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
            return card(item, false, uploadsFor(item));
          })
          .join("") +
        "</div>" +
        "</section>";
    }

    html += generalSection(uploadsByKey["general"] || []);
    html += "</div>";
    root.innerHTML = html;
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

  function handleFiles(key, fileList) {
    const files = Array.prototype.slice.call(fileList || []);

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
        assembly: key,
        name: file.name,
        type: file.type || "",
        size: file.size,
        added: Date.now(),
        blob: file
      };
    });

    addUploads(records)
      .then(function () {
        setStatus(key, "");
      })
      .catch(function () {
        setStatus(key, t("uploadFailed"));
      });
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
        deleteUpload(id)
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
      const box = trigger.closest(".upload-box");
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

    const key = target.getAttribute("data-assembly");
    const files = Array.prototype.slice.call(target.files || []);
    target.value = "";
    handleFiles(key, files);
  });

  root.addEventListener("dragover", function (event) {
    const box =
      event.target instanceof Element ? event.target.closest(".upload-box") : null;
    if (!box) {
      return;
    }
    event.preventDefault();
    box.classList.add("is-dragover");
  });

  root.addEventListener("dragleave", function (event) {
    const box =
      event.target instanceof Element ? event.target.closest(".upload-box") : null;
    if (box && !box.contains(event.relatedTarget)) {
      box.classList.remove("is-dragover");
    }
  });

  root.addEventListener("drop", function (event) {
    const box =
      event.target instanceof Element ? event.target.closest(".upload-box") : null;
    if (!box) {
      return;
    }
    event.preventDefault();
    box.classList.remove("is-dragover");

    const key = box.getAttribute("data-assembly");
    const files = event.dataTransfer
      ? Array.prototype.slice.call(event.dataTransfer.files || [])
      : [];
    if (key != null && files.length) {
      handleFiles(key, files);
    }
  });

  render();
  document.addEventListener("langchange", render);
})();

/*
  Per-event file materials.

  All visitors can see files that admins uploaded for an event. Upload and
  delete controls only render when an authenticated (admin) Supabase session
  exists. When Supabase is not configured, this module renders nothing and the
  page keeps working with the static attachments from js/data.js.
*/

(function () {
  const POSTER_EXTENSIONS = ["png", "jpg", "jpeg", "webp", "svg", "gif"];
  const DOCUMENT_EXTENSIONS = ["pdf", "ppt", "pptx", "doc", "docx"];
  const ALLOWED_EXTENSIONS = POSTER_EXTENSIONS.concat(DOCUMENT_EXTENSIONS);
  const MAX_BYTES = 25 * 1024 * 1024;

  function acceptFor(extensions) {
    return extensions
      .map(function (ext) {
        return "." + ext;
      })
      .join(",");
  }

  const POSTER_ACCEPT = acceptFor(POSTER_EXTENSIONS);
  const DOCUMENT_ACCEPT = acceptFor(DOCUMENT_EXTENSIONS);

  const ICON_UPLOAD =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>' +
    '<polyline points="17 8 12 3 7 8"></polyline>' +
    '<line x1="12" y1="3" x2="12" y2="15"></line>' +
    "</svg>";

  let renderToken = 0;

  function configured() {
    return Boolean(window.SchoolSupabase && SchoolSupabase.configured);
  }

  function toItem(file, canRemove) {
    const image = isImageFile(file.name);
    return {
      title: file.name,
      src: file.url,
      alt: file.name,
      isImage: image,
      ext: (fileExtension(file.name) || "FILE").toUpperCase(),
      removeId: canRemove ? file.id : null,
      downloadName: image ? "" : file.name
    };
  }

  function uploadActionHtml(kind, label, buttonText, accept) {
    return (
      '<div class="upload-action">' +
      '<span class="upload-action-label">' + escapeHtml(label) + "</span>" +
      '<input type="file" class="upload-input" data-kind="' + kind +
      '" accept="' + accept + '" multiple hidden>' +
      '<button type="button" class="btn btn-primary upload-trigger" data-kind="' +
      kind + '">' + escapeHtml(buttonText) + "</button>" +
      "</div>"
    );
  }

  function uploadBoxHtml() {
    return (
      '<div class="upload-box">' +
      '<div class="upload-icon" aria-hidden="true">' + ICON_UPLOAD + "</div>" +
      '<div class="upload-text">' +
      '<p class="upload-title">' + escapeHtml(t("uploadTitle")) + "</p>" +
      '<p class="upload-hint">' + escapeHtml(t("uploadHint")) + "</p>" +
      '<p class="upload-note">' + escapeHtml(t("uploadTypes")) + " · " +
      escapeHtml(t("adminOnly")) + "</p>" +
      "</div>" +
      '<div class="upload-actions">' +
      uploadActionHtml("poster", t("posters"), t("uploadPosters"), POSTER_ACCEPT) +
      uploadActionHtml("document", t("documents"), t("uploadDocuments"), DOCUMENT_ACCEPT) +
      "</div>" +
      '<p class="upload-status" role="status" hidden></p>' +
      "</div>"
    );
  }

  async function mount(scope, event) {
    const section = scope.querySelector("#event-files-section");
    const staticHost = scope.querySelector("#event-files-static");
    const remote = scope.querySelector("#event-files-remote");
    const admin = scope.querySelector("#event-files-admin");

    if (!section || !remote || !admin) {
      return;
    }

    const key = eventKey(event);
    const token = ++renderToken;
    const pathById = {};
    let canRemove = false;

    function setEmptyState(hasStatic, hasRemote, hasAdmin) {
      section.hidden = !hasStatic && !hasRemote && !hasAdmin;
    }

    async function refresh() {
      let session = null;
      if (configured()) {
        session = await getSessionSafe();
      }
      if (token !== renderToken) {
        return;
      }

      canRemove = Boolean(session);

      let files = [];
      if (configured()) {
        try {
          files = await SchoolSupabase.listEventFiles(key);
        } catch (error) {
          files = [];
        }
      }
      if (token !== renderToken) {
        return;
      }

      Object.keys(pathById).forEach(function (id) {
        delete pathById[id];
      });
      files.forEach(function (file) {
        pathById[file.id] = file.path;
      });

      remote.innerHTML = files.length
        ? renderAttachmentGroups(
            files.map(function (file) {
              return toItem(file, canRemove);
            })
          )
        : "";

      admin.innerHTML = canRemove ? uploadBoxHtml() : "";

      const hasStatic = Boolean(staticHost && staticHost.querySelector(".attachments"));
      setEmptyState(hasStatic, files.length > 0, canRemove);

      if (canRemove) {
        wireUpload(refresh);
      }
    }

    function wireUpload(refreshFn) {
      const box = admin.querySelector(".upload-box");
      if (!box) {
        return;
      }

      const status = box.querySelector(".upload-status");

      function setStatus(message, isError) {
        if (!status) {
          return;
        }
        status.hidden = !message;
        status.textContent = message || "";
        status.classList.toggle("is-error", Boolean(isError));
      }

      box.querySelectorAll(".upload-trigger").forEach(function (trigger) {
        trigger.addEventListener("click", function () {
          const kind = trigger.getAttribute("data-kind") || "";
          const input = box.querySelector(
            '.upload-input[data-kind="' + kind + '"]'
          );
          if (input) {
            input.click();
          }
        });
      });

      box.querySelectorAll(".upload-input").forEach(function (input) {
        input.addEventListener("change", function () {
          const kind = input.getAttribute("data-kind") || "";
          const files = Array.prototype.slice.call(input.files || []);
          input.value = "";
          upload(files, setStatus, refreshFn, kind);
        });
      });

      ["dragenter", "dragover"].forEach(function (type) {
        box.addEventListener(type, function (dragEvent) {
          dragEvent.preventDefault();
          box.classList.add("is-dragover");
        });
      });

      ["dragleave", "dragend"].forEach(function (type) {
        box.addEventListener(type, function (dragEvent) {
          if (!box.contains(dragEvent.relatedTarget)) {
            box.classList.remove("is-dragover");
          }
        });
      });

      box.addEventListener("drop", function (dropEvent) {
        dropEvent.preventDefault();
        box.classList.remove("is-dragover");
        const files = dropEvent.dataTransfer
          ? Array.prototype.slice.call(dropEvent.dataTransfer.files || [])
          : [];
        upload(files, setStatus, refreshFn);
      });
    }

    function allowedExtension(kind, ext) {
      if (kind === "poster") {
        return POSTER_EXTENSIONS.includes(ext);
      }
      if (kind === "document") {
        return DOCUMENT_EXTENSIONS.includes(ext);
      }
      return ALLOWED_EXTENSIONS.includes(ext);
    }

    function upload(files, setStatus, refreshFn, kind) {
      const accepted = (files || []).filter(function (file) {
        return (
          allowedExtension(kind, fileExtension(file.name)) &&
          file.size <= MAX_BYTES
        );
      });

      if (!accepted.length) {
        setStatus(t("uploadUnsupported"), true);
        return;
      }

      setStatus(t("uploadInProgress"));

      accepted
        .reduce(function (chain, file) {
          return chain.then(function () {
            return SchoolSupabase.uploadEventFile(key, file);
          });
        }, Promise.resolve())
        .then(function () {
          setStatus("");
          refreshFn();
        })
        .catch(function () {
          setStatus(t("uploadFailed"), true);
        });
    }

    remote.addEventListener("click", function (clickEvent) {
      const target = clickEvent.target;
      if (!(target instanceof Element)) {
        return;
      }

      const button = target.closest(".remove-attachment");
      if (!button) {
        return;
      }

      const id = button.getAttribute("data-remove-id");
      const path = id ? pathById[id] : null;
      if (!id || !path || !canRemove) {
        return;
      }

      button.disabled = true;
      SchoolSupabase.deleteEventFile({ id: id, path: path })
        .then(function () {
          return refresh();
        })
        .catch(function () {
          button.disabled = false;
        });
    });

    await refresh();
  }

  function getSessionSafe() {
    return SchoolSupabase.getSession().catch(function () {
      return null;
    });
  }

  window.EventUploads = { mount: mount };
})();

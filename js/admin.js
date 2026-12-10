/*
  Admin sign-in page. Uses Supabase Auth so only authenticated admins can
  upload/delete event files. Visitors never need to sign in.
*/

(function () {
  const root = document.getElementById("admin-root");
  if (!root) {
    return;
  }

  function configured() {
    return Boolean(window.SchoolSupabase && SchoolSupabase.configured);
  }

  function renderNotConfigured() {
    root.innerHTML =
      '<div class="empty-state">' +
      "<h2>" + escapeHtml(t("adminTitle")) + "</h2>" +
      "<p>" + escapeHtml(t("adminNotConfigured")) + "</p>" +
      "</div>";
  }

  function renderSignedIn(session) {
    const email = (session && session.user && session.user.email) || "";
    root.innerHTML =
      '<div class="admin-panel">' +
      '<p class="admin-status">' + escapeHtml(t("adminSignedIn")) +
      " <strong>" + escapeHtml(email) + "</strong></p>" +
      '<div class="admin-actions">' +
      '<a class="btn btn-primary" href="events.html">' +
      escapeHtml(t("adminGoEvents")) + "</a>" +
      '<button type="button" class="btn btn-ghost" id="admin-signout">' +
      escapeHtml(t("adminSignOut")) + "</button>" +
      "</div>" +
      "</div>";

    const button = document.getElementById("admin-signout");
    if (button) {
      button.addEventListener("click", function () {
        button.disabled = true;
        SchoolSupabase.signOut()
          .then(function () {
            render(null);
          })
          .catch(function () {
            button.disabled = false;
          });
      });
    }
  }

  function renderForm() {
    root.innerHTML =
      '<form class="admin-form" id="admin-form" novalidate>' +
      '<label class="admin-field">' +
      '<span>' + escapeHtml(t("adminEmail")) + "</span>" +
      '<input type="email" name="email" autocomplete="username" required>' +
      "</label>" +
      '<label class="admin-field">' +
      '<span>' + escapeHtml(t("adminPassword")) + "</span>" +
      '<input type="password" name="password" autocomplete="current-password" required>' +
      "</label>" +
      '<p class="admin-error" id="admin-error" role="alert" hidden></p>' +
      '<button type="submit" class="btn btn-primary">' +
      escapeHtml(t("adminSignIn")) + "</button>" +
      "</form>";

    const form = document.getElementById("admin-form");
    const error = document.getElementById("admin-error");
    if (!form) {
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const emailInput = form.querySelector('[name="email"]');
      const passwordInput = form.querySelector('[name="password"]');
      const email = emailInput ? emailInput.value.trim() : "";
      const password = passwordInput ? passwordInput.value : "";

      error.hidden = true;

      SchoolSupabase.signIn(email, password)
        .then(function (session) {
          if (session) {
            render(session);
          }
        })
        .catch(function () {
          error.hidden = false;
          error.textContent = t("adminLoginFailed");
        });
    });
  }

  function render(session) {
    if (!configured()) {
      renderNotConfigured();
      return;
    }
    if (session) {
      renderSignedIn(session);
    } else {
      renderForm();
    }
  }

  document.addEventListener("langchange", function () {
    SchoolSupabase.getSession()
      .then(render)
      .catch(function () {
        render(null);
      });
  });

  if (!configured()) {
    render(null);
    return;
  }

  SchoolSupabase.getSession()
    .then(render)
    .catch(function () {
      render(null);
    });

  SchoolSupabase.onAuthChange(render);
})();

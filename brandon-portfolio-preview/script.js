(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const menu = document.querySelector(".menu-toggle");
  const nav = document.getElementById("nav");
  const mobile = window.matchMedia("(max-width: 760px)");
  const setMenu = (open, restoreFocus = false) => {
    menu.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
    if (restoreFocus) menu.focus();
  };
  menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || !mobile.matches) return;
    setMenu(false);
    const target = document.querySelector(link.getAttribute("href"));
    if (target) {
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") setMenu(false, true);
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".site-header")) setMenu(false);
  });
  mobile.addEventListener("change", () => setMenu(false));

  if ("IntersectionObserver" in window) {
    const links = [...nav.querySelectorAll("a")];
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        links.forEach((link) => {
          if (link.hash === "#" + entry.target.id) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      }
    }, { rootMargin: "-25% 0px -60% 0px" });
    document.querySelectorAll("#about, #skills, #work, #contact").forEach((section) => observer.observe(section));
  }

  const filters = document.querySelector(".filters");
  filters.hidden = false;
  filters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    const filter = button.dataset.filter;
    filters.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    let count = 0;
    document.querySelectorAll(".project").forEach((project) => {
      project.hidden = filter !== "all" && project.dataset.category !== filter;
      if (!project.hidden) count++;
    });
    document.getElementById("filter-status").textContent = "Showing " + count + (count === 1 ? " sample item." : " sample items.");
  });

  const dialog = document.getElementById("project-dialog");
  let opener = null;
  document.querySelectorAll(".project-open").forEach((button) => {
    button.addEventListener("click", () => {
      const article = button.closest(".project");
      opener = button;
      document.getElementById("dialog-title").textContent = button.childNodes[0].textContent.trim();
      document.getElementById("dialog-body").textContent = "Sample text: " + article.querySelector(":scope > p:last-child").textContent;
      dialog.showModal();
    });
  });
  dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => { if (opener) opener.focus(); });

  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  const message = document.getElementById("message");
  const count = document.getElementById("char-count");
  document.getElementById("submit-button").disabled = false;

  const fields = {
    name: (value) => value.length < 2 ? "Enter a sample name with at least 2 characters." : "",
    email: (value) => {
      const input = document.getElementById("email");
      return !value || input.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ? "Enter a valid email address, such as you@example.com." : "";
    },
    message: (value) => value.length < 10 ? "Enter a sample message with at least 10 characters." : ""
  };

  function validate(id) {
    const input = document.getElementById(id);
    const error = fields[id](input.value.trim());
    document.getElementById(id + "-error").textContent = error;
    if (error) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    return !error;
  }
  function clearStatus() {
    status.textContent = "";
    status.classList.remove("invalid");
  }
  function updateCount() {
    count.textContent = message.value.length.toLocaleString("en-US") + " / 1,500";
  }
  form.addEventListener("input", (event) => {
    clearStatus();
    updateCount();
    const id = event.target.id;
    if (fields[id] && event.target.getAttribute("aria-invalid") === "true") validate(id);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearStatus();
    const invalid = Object.keys(fields).filter((id) => !validate(id));
    if (invalid.length) {
      status.textContent = "Please check the highlighted fields and try again.";
      status.classList.add("invalid");
      document.getElementById(invalid[0]).focus();
      return;
    }
    const name = document.getElementById("name").value.trim();
    const topic = document.getElementById("topic").value.toLowerCase();
    form.reset();
    updateCount();
    status.textContent = "Thanks, " + name + ". Your demo message about " + topic + " passed validation. This is only a demo: nothing was sent or saved.";
    status.focus();
  });
  form.addEventListener("reset", () => {
    Object.keys(fields).forEach((id) => {
      document.getElementById(id).removeAttribute("aria-invalid");
      document.getElementById(id + "-error").textContent = "";
    });
    clearStatus();
    setTimeout(updateCount, 0);
  });
})();

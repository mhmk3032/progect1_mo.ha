/* Gym site interactions: smooth scroll, scroll reveal, counters, booking form */
(function () {
  "use strict";

  // 1. Header gets more solid after scrolling
  var header = document.querySelector(".header");
  function onScroll() {
    if (header) header.classList.toggle("header-scrolled", window.scrollY > 40);
    if (toTop) toTop.classList.toggle("show", window.scrollY > 600);
  }

  // 2. Smooth scrolling for nav links
  var targets = { Home: "#home", About: "#about", classes: "#services", Prices: "#prices", Team: "#team",
    "Personal Traning": "#services", "Fitness Classes": "#services", "Nutrition Plans": "#services", Services: "#services" };
  document.querySelectorAll(".ul-header a").forEach(function (a) {
    var key = a.textContent.trim();
    if (targets[key]) a.setAttribute("href", targets[key]);
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href");
    if (id.length < 2) { e.preventDefault(); return; }
    var el = document.querySelector(id);
    if (el) {
      e.preventDefault();
      var y = el.getBoundingClientRect().top + window.scrollY - 60;
      window.scrollTo({ top: id === "#home" ? 0 : y, behavior: "smooth" });
    }
  });

  // Mobile menu
  var navBtn = document.querySelector(".nav-toggle"), navList = document.querySelector(".ul-header");
  if (navBtn && navList) {
    navBtn.addEventListener("click", function () {
      var open = navList.classList.toggle("open");
      navBtn.setAttribute("aria-expanded", open);
    });
    navList.addEventListener("click", function (e) { if (e.target.closest("a")) navList.classList.remove("open"); });
  }

  // 3. Back to top button
  var toTop = document.createElement("button");
  toTop.className = "to-top";
  toTop.setAttribute("aria-label", "Back to top");
  toTop.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
  toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  document.body.appendChild(toTop);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 4. Reveal on scroll
  var revealSel = ".best, .services, .Offer, .price, .team-item, .prog, .manager, .coach, .content_about, .img_about";
  var items = document.querySelectorAll(revealSel);
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el, i) { el.classList.add("reveal"); el.style.transitionDelay = (i % 3) * 90 + "ms"; io.observe(el); });

    // 5. Animated counters
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        var h = en.target.querySelector("h2");
        var m = h && h.textContent.trim().match(/^(\d+)(.*)$/);
        if (!m) return;
        var end = parseInt(m[1], 10), suffix = m[2], start = null;
        function step(t) {
          if (!start) start = t;
          var p = Math.min((t - start) / 1400, 1);
          h.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });
    document.querySelectorAll(".stat-item").forEach(function (el) { cio.observe(el); });
  }

  // 6. Booking / membership form (front-end demo: validates and shows confirmation)
  var modal = document.createElement("div");
  modal.className = "book-modal";
  modal.innerHTML =
    '<div class="book-box" role="dialog" aria-modal="true" aria-labelledby="book-title">' +
    '<button class="book-close" aria-label="Close">&times;</button>' +
    '<h2 id="book-title">Book your free session</h2>' +
    '<form novalidate>' +
    '<label>Full name<input name="name" type="text" autocomplete="name"></label>' +
    '<label>Phone<input name="phone" type="tel" autocomplete="tel" placeholder="01XXXXXXXXX"></label>' +
    '<label>Plan<select name="plan"><option>Basic Membership - $30/month</option>' +
    '<option>Pro Fitness - $60/month</option><option>VIP Membership - $90/month</option>' +
    '<option>Not sure yet</option></select></label>' +
    '<p class="book-error" aria-live="polite"></p>' +
    '<button type="submit" class="book-submit">Send request</button>' +
    '</form>' +
    '<div class="book-done" hidden><i class="fa-solid fa-circle-check"></i>' +
    '<h3>Request received</h3><p></p></div></div>';
  document.body.appendChild(modal);
  var form = modal.querySelector("form"), err = modal.querySelector(".book-error"),
      done = modal.querySelector(".book-done"), title = modal.querySelector("#book-title"),
      sel = form.elements.plan;

  function openModal(plan) {
    form.hidden = false; done.hidden = true; title.hidden = false; err.textContent = "";
    if (plan) for (var i = 0; i < sel.options.length; i++) if (sel.options[i].text.indexOf(plan) === 0) sel.selectedIndex = i;
    modal.classList.add("open");
    form.elements.name.focus();
  }
  function closeModal() { modal.classList.remove("open"); }
  modal.addEventListener("click", function (e) { if (e.target === modal || e.target.closest(".book-close")) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });

  document.querySelectorAll(".btn3").forEach(function (b) {
    b.addEventListener("click", function () {
      var plan = b.parentElement.querySelector(".p_price7");
      openModal(plan ? plan.textContent.trim() : "");
    });
  });
  var cta = document.querySelector(".home-button1");
  if (cta) cta.addEventListener("click", function () { openModal(""); });
  var more = document.querySelector(".home-button2");
  if (more) more.addEventListener("click", function () {
    window.scrollTo({ top: document.querySelector(".second-page").getBoundingClientRect().top + window.scrollY - 60, behavior: "smooth" });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.elements.name.value.trim(), phone = form.elements.phone.value.replace(/[\s-]/g, "");
    if (name.length < 2) { err.textContent = "Please enter your name."; form.elements.name.focus(); return; }
    if (!/^(\+?20|0)?1[0125]\d{8}$/.test(phone)) { err.textContent = "Please enter a valid Egyptian mobile number."; form.elements.phone.focus(); return; }
    err.textContent = "";
    form.hidden = true; title.hidden = true; done.hidden = false;
    done.querySelector("p").textContent = "Thanks " + name.split(" ")[0] + ", we will call you about the " + sel.value.split(" - ")[0] + ".";
    form.reset();
  });
})();

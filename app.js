/* =====================================================================
   РАБОТА САЙТА
   ---------------------------------------------------------------------
   1) Читает тексты и цены из config.js и расставляет их по странице.
   2) Проверяет форму и сохраняет заявки в память браузера (localStorage).
   Ничего никуда не уходит и ничего не покупается — всё внутри проекта.
   ===================================================================== */

(function () {
  "use strict";

  var DATA = window.SITE;
  if (!DATA) {
    console.error("Не найден файл config.js — сайт не знает, что показывать.");
    return;
  }

  var STORE_KEY = "annaNailsZayavki";

  /* ------------------------------------------------------------------
     0. Мелкие помощники
     ------------------------------------------------------------------ */
  function el(tag, cls, html) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  // Защита от «плохого» текста: переводим < > в безопасные символы
  function safe(text) {
    return String(text === undefined || text === null ? "" : text)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // достаём значение из SITE по пути вида "header.title"
  function pick(path) {
    return path.split(".").reduce(function (obj, key) {
      return obj && obj[key] !== undefined ? obj[key] : null;
    }, DATA);
  }

  /* ------------------------------------------------------------------
     1. Простые подписи: data-bind="header.title" -> текст из config.js
     ------------------------------------------------------------------ */
  document.querySelectorAll("[data-bind]").forEach(function (node) {
    var value = pick(node.getAttribute("data-bind"));
    if (value !== null && value !== undefined && value !== "") node.textContent = value;
  });

  /* ------------------------------------------------------------------
     2. Шапка и футер: телефоны, почта, соцсети
     ------------------------------------------------------------------ */
  var f = DATA.footer;
  var telHref = "tel:" + (f.phoneLink || f.phone || "").replace(/[^+\d]/g, "");
  document.getElementById("headerPhone").href = telHref;
  document.getElementById("headerPhone").textContent = DATA.header.phoneText;
  var fp = document.getElementById("footerPhone");
  fp.href = telHref;
  fp.textContent = f.phone;
  var fm = document.getElementById("footerMail");
  fm.href = "mailto:" + f.email;
  fm.textContent = f.email;

  var social = document.getElementById("socialList");
  (f.social || []).forEach(function (s) {
    var li = el("li");
    var a = el("a", "", safe(s.name));
    a.href = s.url;
    a.target = "_blank";
    a.rel = "noopener";
    li.appendChild(a);
    social.appendChild(li);
  });

  /* ------------------------------------------------------------------
     3. Блок «Обо мне»
     ------------------------------------------------------------------ */
  var about = DATA.about;
  document.getElementById("aboutPhoto").src = about.photo;
  document.getElementById("aboutPhoto").alt = about.photoAlt || "Фото мастера";
  var pBox = document.getElementById("aboutParagraphs");
  (about.paragraphs || []).forEach(function (text) {
    pBox.appendChild(el("p", "", safe(text)));
  });
  var factBox = document.getElementById("aboutFacts");
  (about.facts || []).forEach(function (item) {
    factBox.appendChild(el("li", "", "<b>" + safe(item.number) + "</b><span>" + safe(item.label) + "</span>"));
  });

  /* ------------------------------------------------------------------
     4. Услуги и цены
     ------------------------------------------------------------------ */
  var cards = document.getElementById("serviceCards");
  (DATA.services.items || []).forEach(function (srv) {
    var card = el("article", "card");
    card.appendChild(el("div", "card-top",
      "<h3>" + safe(srv.name) + "</h3><span class='price'>" + safe(srv.price) + "</span>"));
    card.appendChild(el("p", "desc", safe(srv.description || "")));
    if (srv.duration) card.appendChild(el("p", "time", "⏱ " + safe(srv.duration)));
    var btn = el("button", "pick", "Выбрать");
    btn.type = "button";
    btn.dataset.service = srv.name;
    card.appendChild(btn);
    cards.appendChild(card);
  });

  // Кнопка «Выбрать» подставляет услугу в форму и ведёт к форме
  cards.addEventListener("click", function (event) {
    var btn = event.target.closest(".pick");
    if (!btn) return;
    var select = document.getElementById("fService");
    select.value = btn.dataset.service;
    document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
    fName.focus({ preventScroll: true });
  });

  /* ------------------------------------------------------------------
     5. Галерея + просмотр по нажатию
     ------------------------------------------------------------------ */
  var grid = document.getElementById("galleryGrid");
  (DATA.gallery.items || []).forEach(function (item) {
    var fig = el("figure", "shot");
    var img = el("img");
    img.src = item.src;
    img.alt = item.caption || "Работа мастера";
    img.loading = "lazy";          // грузим фото по мере прокрутки — быстрее на телефоне
    fig.appendChild(img);
    if (item.caption) fig.appendChild(el("figcaption", "", safe(item.caption)));
    fig.addEventListener("click", function () { openLightbox(item.src, item.caption); });
    grid.appendChild(fig);
  });

  var box = el("div", "lightbox");
  box.style.cssText = "position:fixed;inset:0;background:rgba(60,40,45,.9);display:none;" +
    "align-items:center;justify-content:center;z-index:99;padding:20px;cursor:zoom-out;";
  var bigImg = el("img");
  bigImg.style.cssText = "max-width:95%;max-height:85%;border-radius:16px;border:6px solid #fff";
  box.appendChild(bigImg);
  document.body.appendChild(box);
  box.addEventListener("click", function () { box.style.display = "none"; });

  function openLightbox(src, caption) {
    bigImg.src = src;
    bigImg.alt = caption || "";
    box.style.display = "flex";
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") box.style.display = "none";
  });

  /* ------------------------------------------------------------------
     6. Отзывы
     ------------------------------------------------------------------ */
  var reviews = document.getElementById("reviewCards");
  (DATA.reviews.items || []).forEach(function (r) {
    var stars = "★".repeat(Math.max(0, Math.min(5, Number(r.rating) || 0))) +
                "☆".repeat(Math.max(0, 5 - (Number(r.rating) || 0)));
    var card = el("article", "review");
    card.appendChild(el("div", "who",
      "<span class='avatar'>" + safe(String(r.name || "?").charAt(0)) + "</span>" +
      "<span>" + safe(r.name) + "</span><span class='stars'>" + stars + "</span>"));
    card.appendChild(el("p", "", safe(r.text)));
    reviews.appendChild(card);
  });

  /* ------------------------------------------------------------------
     7. ФОРМА
     ------------------------------------------------------------------ */
  var form = document.getElementById("bookingForm");
  // поля берём по id: form.name само по себе значит «имя формы», а не поле ввода
  var fName = document.getElementById("fName");
  var fPhone = document.getElementById("fPhone");
  var fDate = document.getElementById("fDate");
  var fTime = document.getElementById("fTime");
  var fComment = document.getElementById("fComment");
  var select = document.getElementById("fService");
  var thanks = document.getElementById("thanksBox");
  var tg = DATA.booking.telegram || {};

  document.getElementById("submitBtn").textContent = DATA.booking.buttonText || "Отправить заявку";

  // список услуг в выпадающем списке = тот же, что в блоке «Услуги»
  (DATA.services.items || []).forEach(function (srv) {
    var opt = el("option", "", safe(srv.name) + " — " + safe(srv.price));
    opt.value = srv.name;
    select.appendChild(opt);
  });

  // нельзя записаться в прошедший день
  fDate.min = new Date().toISOString().slice(0, 10);

  // маска телефона: +7 (999) 123-45-67
  fPhone.addEventListener("input", function () {
    var d = fPhone.value.replace(/\D/g, "");
    if (d.startsWith("8")) d = "7" + d.slice(1);
    if (d && !d.startsWith("7")) d = "7" + d;
    d = d.slice(0, 11);
    var out = "+7";
    if (d.length > 1) out += " (" + d.slice(1, 4);
    if (d.length >= 5) out += ") " + d.slice(4, 7);
    if (d.length >= 8) out += "-" + d.slice(7, 9);
    if (d.length >= 10) out += "-" + d.slice(9, 11);
    fPhone.value = out;
  });

  function setError(name, message) {
    var field = form.querySelector('[name="' + name + '"]');
    var note = form.querySelector('[data-error="' + name + '"]');
    if (field) field.classList.toggle("invalid", Boolean(message));
    if (note) note.textContent = message || "";
    return !message;
  }

  function validate() {
    var ok = true;
    ok = setError("name", fName.value.trim().length < 2 ? "Напишите имя, хотя бы 2 буквы" : "") && ok;
    var digits = fPhone.value.replace(/\D/g, "");
    ok = setError("phone", digits.length < 11 ? "Нужен номер целиком: +7 и 10 цифр" : "") && ok;
    ok = setError("date", !fDate.value ? "Выберите дату" : "") && ok;
    ok = setError("time", !fTime.value ? "Выберите время" : "") && ok;
    ok = setError("service", !form.service.value ? "Выберите услугу" : "") && ok;
    return ok;
  }

  // читаем и пишем список заявок в память браузера
  function loadAll() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveAll(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); return true; }
    catch (e) { console.error("Браузер запретил сохранять заявки", e); return false; }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    thanks.hidden = true;
    if (!validate()) {
      var firstBad = form.querySelector(".invalid");
      if (firstBad) firstBad.focus();
      return;
    }

    var request = {
      id: Date.now(),
      name: fName.value.trim(),
      phone: fPhone.value.trim(),
      date: fDate.value,
      time: fTime.value,
      service: select.value,
      comment: fComment.value.trim(),
      created: new Date().toISOString()
    };

    var list = loadAll();
    list.unshift(request);
    var stored = DATA.booking.saveLocally !== false ? saveAll(list) : true;

    thanks.textContent = stored
      ? (DATA.booking.thanks || "Спасибо! Заявка сохранена.")
      : "Спасибо! Но браузер не дал сохранить заявку — напишите сразу в Telegram.";
    thanks.hidden = false;

    // кнопка Telegram наполняется текстом заявки и, если включено, открывается сама
    buildTelegramLink(request);
    if (stored) form.reset();

    thanks.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  /* ------------------------------------------------------------------
     8. Telegram: ссылка с готовым текстом сообщения
     ------------------------------------------------------------------ */
  function requestText(r) {
    var lines = [tg.message || "Здравствуйте! Хочу записаться."];
    if (r) {
      lines.push("");
      if (r.name)    lines.push("Имя: " + r.name);
      if (r.phone)   lines.push("Телефон: " + r.phone);
      if (r.service) lines.push("Услуга: " + r.service);
      if (r.date)    lines.push("Дата: " + humanDate(r.date));
      if (r.time)    lines.push("Время: " + r.time);
      if (r.comment) lines.push("Комментарий: " + r.comment);
    }
    return lines.join("\n");
  }

  function humanDate(iso) {
    if (!iso) return "";
    var p = iso.split("-");
    if (p.length !== 3) return iso;
    return p[2] + "." + p[1] + "." + p[0];
  }

  function telegramUrl(text) {
    var user = (tg.username || "").replace(/^@/, "");
    return "https://t.me/" + (user || "telegram") + "?text=" + encodeURIComponent(text);
  }

  function buildTelegramLink(r) {
    var link = document.getElementById("telegramBtn");
    link.href = telegramUrl(requestText(r));
    if (r && tg.autoOpen) window.open(link.href, "_blank");
  }

  buildTelegramLink(null); // ссылка работает и до отправки формы

  /* ------------------------------------------------------------------
     9. Заявки в консоли — удобно смотреть разработчику
     ------------------------------------------------------------------ */
  window.ANNA = {
    config: DATA,
    zayavki: loadAll,
    clear: function () { localStorage.removeItem(STORE_KEY); return []; }
  };
})();

/* =====================================================================
   СПИСОК ЗАЯВОК
   Читает то, что сохранил app.js (память браузера = localStorage),
   показывает таблицу, даёт скачать CSV и почистить список.
   ===================================================================== */

(function () {
  "use strict";

  var STORE_KEY = "annaNailsZayavki"; // то же имя, что в app.js — важно!

  var rowsBox = document.getElementById("rows");
  var table = document.getElementById("table");
  var empty = document.getElementById("empty");
  var count = document.getElementById("count");

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; }
    catch (e) { return []; }
  }

  function esc(text) {
    return String(text || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function humanDate(iso) {
    if (!iso) return "";
    var p = String(iso).split("-");
    return p.length === 3 ? p[2] + "." + p[1] + "." + p[0] : iso;
  }

  function humanTime(created) {
    var d = new Date(created);
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    return pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear() +
           " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  function render() {
    var list = load();
    rowsBox.innerHTML = "";
    count.textContent = list.length;
    table.hidden = list.length === 0;
    empty.hidden = list.length !== 0;

    list.forEach(function (r) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        cell("Когда", humanTime(r.created)) +
        cell("Имя", esc(r.name)) +
        cell("Телефон", '<a href="tel:' + esc(String(r.phone || "").replace(/[^+\d]/g, "")) + '">' + esc(r.phone) + "</a>") +
        cell("Дата", humanDate(r.date)) +
        cell("Время", esc(r.time)) +
        cell("Услуга", esc(r.service)) +
        cell("Комментарий", esc(r.comment)) +
        '<td data-label=""><button type="button" data-del="' + r.id + '" ' +
        'style="min-height:44px;padding:8px 16px;border-radius:999px;border:1px solid #e7d9c9;' +
        'background:#fff;color:#c94f4f;font-size:.95rem;cursor:pointer">удалить</button></td>';
      rowsBox.appendChild(tr);
    });
  }

  function cell(label, html) {
    return '<td data-label="' + label + '">' + (html || "—") + "</td>";
  }

  // удаление одной заявки
  rowsBox.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-del]");
    if (!btn) return;
    var id = Number(btn.getAttribute("data-del"));
    var left = load().filter(function (r) { return Number(r.id) !== id; });
    localStorage.setItem(STORE_KEY, JSON.stringify(left));
    render();
  });

  document.getElementById("refreshBtn").addEventListener("click", render);

  document.getElementById("clearBtn").addEventListener("click", function () {
    if (!confirm("Удалить все заявки с этого устройства? Это не вернуть.")) return;
    localStorage.removeItem(STORE_KEY);
    render();
  });

  // CSV открывается в Excel и Google Таблицах (бесплатно)
  document.getElementById("csvBtn").addEventListener("click", function () {
    var list = load();
    if (!list.length) { alert("Заявок пока нет — нечего скачивать."); return; }
    var head = ["Оставлена", "Имя", "Телефон", "Дата", "Время", "Услуга", "Комментарий"];
    var lines = [head.join(";")];
    list.forEach(function (r) {
      lines.push([
        humanTime(r.created), r.name, r.phone, humanDate(r.date), r.time, r.service, r.comment
      ].map(function (v) {
        return '"' + String(v || "").replace(/"/g, '""') + '"';
      }).join(";"));
    });
    // \ufeff (BOM) нужен, чтобы Excel увидел русские буквы правильно
    var blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    var link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "zayavki-anna-nails.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  });

  render();
  // если сайт открыт в другой вкладке и там пришла заявка — подхватываем
  window.addEventListener("storage", render);
})();

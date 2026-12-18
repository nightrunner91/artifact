/* Просмотрщик снимка: панель, переключение страниц, масштаб на узких экранах. */
(function () {
  "use strict";

  var VIRTUAL_WIDTH = 1280;
  var bar = document.getElementById("vbar");
  var stage = document.getElementById("stage");
  var frame = document.getElementById("frame");
  var origin = document.getElementById("originLink");
  var scaleToggle = document.getElementById("scaleToggle");
  var pageLinks = Array.prototype.slice.call(document.querySelectorAll(".vpage[data-page]"));
  var baseTitle = document.title;
  var baseOrigin = origin ? origin.getAttribute("href") : "";
  var scaleMode = "fit";

  try {
    var saved = sessionStorage.getItem("artifact-view-scale");
    if (saved === "actual" || saved === "fit") scaleMode = saved;
  } catch (e) {}

  function updateBarHeight() {
    if (!bar) return;
    var h = bar.offsetHeight + "px";
    if (document.documentElement.style.getPropertyValue("--bar-h") !== h) {
      document.documentElement.style.setProperty("--bar-h", h);
    }
  }

  function currentPageFromUrl() {
    var params = new URLSearchParams(window.location.search);
    return params.get("page") || "main";
  }

  function findPage(name) {
    for (var i = 0; i < pageLinks.length; i++) {
      if (pageLinks[i].getAttribute("data-page") === name) return pageLinks[i];
    }
    return pageLinks[0] || null;
  }

  function syncPageUi(link) {
    pageLinks.forEach(function (item) {
      var active = item === link;
      item.classList.toggle("is-active", active);
      if (active) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    if (!link) return;
    var pageTitle = link.getAttribute("data-title");
    document.title = pageTitle || baseTitle;
    if (frame && pageTitle) {
      frame.title = "Сохранённая страница: " + pageTitle.replace(/ · Артефакт$/, "");
    }
    var pageOrigin = link.getAttribute("data-original");
    if (origin) origin.href = pageOrigin || baseOrigin;
  }

  function setPage(name, push) {
    var link = findPage(name);
    if (!link) return;
    var src = link.getAttribute("data-src");
    if (src && frame.getAttribute("src") !== src) {
      frame.setAttribute("src", src);
    }
    syncPageUi(link);
    if (push) {
      var url = window.location.pathname + (name === "main" ? "" : "?page=" + encodeURIComponent(name));
      try {
        window.history.pushState({ page: name }, "", url);
      } catch (e) {}
    }
  }

  pageLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      setPage(link.getAttribute("data-page"), true);
    });
  });

  window.addEventListener("popstate", function () {
    setPage(currentPageFromUrl(), false);
  });

  /* Подгонка снимка под ширину сцены: на узких экранах показываем макет целиком
     или даём рассмотреть его в натуральную величину (режим 100%). */
  function layoutFrame() {
    if (!stage || !frame) return;
    var w = stage.clientWidth;
    var h = stage.clientHeight;
    var canScale = w < VIRTUAL_WIDTH;
    if (scaleToggle) {
      scaleToggle.hidden = !canScale;
      scaleToggle.textContent = scaleMode === "fit" ? "100%" : "Вписать";
      scaleToggle.setAttribute(
        "aria-label",
        scaleMode === "fit" ? "Показать страницу в натуральную величину" : "Вписать страницу по ширине экрана"
      );
      scaleToggle.setAttribute("aria-pressed", scaleMode === "actual" ? "true" : "false");
    }
    if (canScale && scaleMode === "fit") {
      var scale = w / VIRTUAL_WIDTH;
      frame.style.width = VIRTUAL_WIDTH + "px";
      frame.style.height = Math.ceil(h / scale) + "px";
      frame.style.transform = "scale(" + scale + ")";
    } else {
      frame.style.width = "100%";
      frame.style.height = "100%";
      frame.style.transform = "none";
    }
  }

  if (scaleToggle) {
    scaleToggle.addEventListener("click", function () {
      scaleMode = scaleMode === "fit" ? "actual" : "fit";
      try {
        sessionStorage.setItem("artifact-view-scale", scaleMode);
      } catch (e) {}
      layoutFrame();
    });
  }

  /* Внешние ссылки внутри снимка открываем в новой вкладке, чтобы просмотрщик
     не терял страницу. Снимок лежит на том же origin, поэтому доступ к документу есть. */
  function prepareFrame() {
    try {
      var doc = frame.contentDocument;
      if (!doc) return;
      var links = doc.querySelectorAll("a[href]");
      for (var i = 0; i < links.length; i++) {
        var href = links[i].getAttribute("href") || "";
        if (/^https?:/i.test(href) || href.indexOf("//") === 0) {
          links[i].setAttribute("target", "_blank");
          links[i].setAttribute("rel", "noopener");
        }
      }
      doc.addEventListener(
        "click",
        function (event) {
          var target = event.target;
          while (target && target !== doc && target.nodeType !== 1) target = target.parentNode;
          if (!target || !target.closest) return;
          var a = target.closest("a[href]");
          if (!a) return;
          var href = a.getAttribute("href") || "";
          if (/^https?:/i.test(href) || href.indexOf("//") === 0) {
            event.preventDefault();
            window.open(a.href, "_blank", "noopener");
          }
        },
        true
      );
    } catch (e) {
      /* Если документ недоступен, оставляем ссылки как есть. */
    }
  }

  if (frame) {
    frame.addEventListener("load", prepareFrame);
  }

  window.addEventListener("resize", function () {
    updateBarHeight();
    layoutFrame();
  });
  if (window.ResizeObserver && bar) {
    new ResizeObserver(function () {
      updateBarHeight();
      layoutFrame();
    }).observe(bar);
  }
  if (window.ResizeObserver && stage) {
    new ResizeObserver(layoutFrame).observe(stage);
  }

  updateBarHeight();
  var initial = currentPageFromUrl();
  if (initial !== "main" && findPage(initial)) {
    setPage(initial, false);
  } else {
    syncPageUi(findPage("main"));
  }
  layoutFrame();
  window.addEventListener("load", function () {
    updateBarHeight();
    layoutFrame();
  });
})();

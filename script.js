/* ==========================================================================
   Serviços AWS — mini site estático
   script.js · tema, menu mobile, busca/filtros, animações e página de erro
   Sem dependências externas. Funciona tanto em http(s) quanto em file://.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var THEME_KEY = "aws-demo-theme";

  function $(selector, context) {
    return (context || document).querySelector(selector);
  }

  function $$(selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  }

  function safeGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      /* modo privado ou storage bloqueado: ignora */
    }
  }

  /* ------------------------------------------------------------------
     1. Tema claro / escuro
     ------------------------------------------------------------------ */
  var themeBtn = $("#theme-toggle");

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;

    if (persist) {
      safeSet(THEME_KEY, theme);
    }

    if (themeBtn) {
      var isDark = theme === "dark";
      themeBtn.setAttribute("aria-pressed", String(isDark));
      themeBtn.setAttribute("aria-label", isDark ? "Ativar tema claro" : "Ativar tema escuro");
    }

    var meta = $('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "dark" ? "#0b1421" : "#232f3e");
    }
  }

  var savedTheme = safeGet(THEME_KEY);
  applyTheme(savedTheme === "dark" ? "dark" : root.dataset.theme === "dark" ? "dark" : "light", false);

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
    });
  }

  /* ------------------------------------------------------------------
     2. Menu mobile
     ------------------------------------------------------------------ */
  var nav = $("#menu");
  var navToggle = $("#nav-toggle");

  if (nav && navToggle) {
    var setMenu = function (open) {
      nav.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    };

    navToggle.addEventListener("click", function () {
      setMenu(navToggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setMenu(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        setMenu(false);
      }
    });

    document.addEventListener("click", function (event) {
      if (!event.target.closest(".site-header")) {
        setMenu(false);
      }
    });
  }

  /* ------------------------------------------------------------------
     3. Busca e filtros de serviços (index.html)
     ------------------------------------------------------------------ */
  var grid = $("#service-grid");

  if (grid) {
    var cards = $$(".service-card", grid);
    var chips = $$(".chip[data-filter]");
    var search = $("#service-search");
    var results = $("#results");
    var empty = $("#empty");
    var clearBtn = $("#clear-filters");
    var activeCategory = "all";

    // Adiciona o contador em cada chip
    chips.forEach(function (chip) {
      var filter = chip.dataset.filter;
      var count = filter === "all"
        ? cards.length
        : cards.filter(function (card) { return card.dataset.category === filter; }).length;

      var badge = document.createElement("span");
      badge.className = "chip-count";
      badge.textContent = String(count);
      badge.setAttribute("aria-hidden", "true");
      chip.appendChild(badge);
    });

    function applyFilters() {
      var query = (search ? search.value : "").trim().toLowerCase();
      var visible = 0;

      cards.forEach(function (card) {
        var matchesCategory = activeCategory === "all" || card.dataset.category === activeCategory;
        var haystack = ((card.dataset.keywords || "") + " " + card.textContent).toLowerCase();
        var matchesQuery = !query || haystack.indexOf(query) !== -1;
        var show = matchesCategory && matchesQuery;

        card.classList.toggle("is-hidden", !show);
        if (show) {
          visible += 1;
        }
      });

      if (results) {
        results.textContent = visible === 1
          ? "1 serviço encontrado"
          : visible + " serviços encontrados";
      }

      if (empty) {
        empty.hidden = visible !== 0;
      }
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        activeCategory = chip.dataset.filter;

        chips.forEach(function (other) {
          var active = other === chip;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-pressed", String(active));
        });

        applyFilters();
      });
    });

    if (search) {
      search.addEventListener("input", applyFilters);
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        if (search) {
          search.value = "";
        }

        activeCategory = "all";
        chips.forEach(function (chip) {
          var active = chip.dataset.filter === "all";
          chip.classList.toggle("is-active", active);
          chip.setAttribute("aria-pressed", String(active));
        });

        applyFilters();

        if (search) {
          search.focus();
        }
      });
    }

    applyFilters();
  }

  /* ------------------------------------------------------------------
     4. Animação de entrada dos cards
     ------------------------------------------------------------------ */
  var reveals = $$(".reveal");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reveals.length) {
    if ("IntersectionObserver" in window && !reduceMotion) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });

      reveals.forEach(function (el) { observer.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("is-visible"); });
    }
  }

  /* ------------------------------------------------------------------
     5. Ano no rodapé
     ------------------------------------------------------------------ */
  var year = String(new Date().getFullYear());
  $$("[data-year]").forEach(function (el) { el.textContent = year; });

  /* ------------------------------------------------------------------
     6. Página de erro (error.html)
     ------------------------------------------------------------------ */
  var requestedPath = $("#requested-path");

  if (requestedPath) {
    var raw = window.location.pathname + window.location.search + window.location.hash;
    var pretty = (raw === "/" || raw === "" || raw === "/index.html")
      ? "(raiz do site)"
      : decodeURIComponent(raw);

    requestedPath.textContent = pretty;

    var copyBtn = $("#copy-path");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var original = "Copiar";

        function feedback(message) {
          copyBtn.textContent = message;
          window.setTimeout(function () { copyBtn.textContent = original; }, 2000);
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(pretty).then(function () {
            feedback("Copiado!");
          }).catch(function () {
            feedback("Copie manualmente");
          });
        } else {
          feedback("Copie manualmente");
        }
      });
    }

    var backBtn = $("#back-btn");
    if (backBtn) {
      backBtn.addEventListener("click", function () {
        if (window.history.length > 1) {
          window.history.back();
        } else {
          window.location.href = window.location.protocol === "file:" ? "index.html" : "/index.html";
        }
      });
    }
  }
})();

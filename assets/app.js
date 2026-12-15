(function () {
  "use strict";

  // =========================================================================
  // AUTO-SUBMIT FORM CONFIGURATION (Paste your free Web3Forms key below)
  // Get a free key in 30 seconds at web3forms.com using lawstate449@gmail.com
  // When empty, the form falls back smoothly to mailto: for offline preview.
  // =========================================================================
  var WEB3FORMS_ACCESS_KEY = "";

  // 1. Mobile navigation toggle (with Escape & outside-click close)
  var menuBtn = document.getElementById("menuBtn");
  var siteNav = document.getElementById("siteNav");
  if (menuBtn && siteNav) {
    function closeNav() {
      siteNav.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
    }
    menuBtn.addEventListener("click", function () {
      var open = siteNav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    siteNav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeNav);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && siteNav.classList.contains("is-open")) {
        closeNav();
        menuBtn.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (siteNav.classList.contains("is-open") && !siteNav.contains(e.target) && !menuBtn.contains(e.target)) {
        closeNav();
      }
    });
  }

  // 2. Sticky header elevation + Top Scroll Progress Bar
  var headerEl = document.querySelector(".header");
  var progressBar = document.querySelector(".scroll-progress__bar");
  function handleScroll() {
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    if (headerEl) {
      headerEl.classList.toggle("is-scrolled", scrollTop > 16);
    }
    if (progressBar) {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = pct.toFixed(1) + "%";
    }
  }
  if (headerEl || progressBar) {
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
  }

  // 3. Active Navigation Highlight on Scroll
  var navLinks = document.querySelectorAll('.nav__link[href^="#"]');
  if (navLinks.length && "IntersectionObserver" in window) {
    var sectionMap = [];
    navLinks.forEach(function (link) {
      var id = link.getAttribute("href").slice(1);
      var sec = document.getElementById(id);
      if (sec) sectionMap.push({ sec: sec, link: link });
    });
    if (sectionMap.length) {
      var navObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            sectionMap.forEach(function (item) {
              item.link.classList.toggle("is-active", item.sec === entry.target);
            });
          }
        });
      }, { rootMargin: "-30% 0px -60% 0px", threshold: 0 });
      sectionMap.forEach(function (item) { navObs.observe(item.sec); });
    }
  }

  // 4. Bilingual consultation form handler (Validation + Auto-API with mailto fallback)
  document.querySelectorAll("form[data-consult-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = ((form.querySelector('[name="name"]') || {}).value || "").trim();
      var phone = ((form.querySelector('[name="phone"]') || {}).value || "").trim();
      var email = ((form.querySelector('[name="email"]') || {}).value || "").trim();
      var service = (form.querySelector('[name="service"]') || {}).value || "";
      var notes = ((form.querySelector('[name="notes"]') || {}).value || "").trim();
      var status = form.querySelector(".form-status");
      var submitBtn = form.querySelector('button[type="submit"]');
      var isTh = document.documentElement.lang === "th";

      if (!name || !phone || !email) {
        if (status) {
          status.classList.add("form-status--error");
          status.textContent = isTh
            ? "กรุณากรอกชื่อ เบอร์โทรศัพท์ และอีเมลให้ครบถ้วน"
            : "Please fill in your name, phone number, and email address.";
          status.hidden = false;
        }
        return;
      }
      if (status) status.classList.remove("form-status--error");

      if (WEB3FORMS_ACCESS_KEY && window.fetch) {
        if (submitBtn) submitBtn.disabled = true;
        if (status) {
          status.textContent = isTh ? "กำลังส่งข้อมูลถึงทีมทนายความ..." : "Sending your inquiry to our legal team...";
          status.hidden = false;
        }
        var payload = {
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: "Lawstate Website Inquiry: " + service + " (" + name + ")",
          from_name: name,
          email: email,
          phone: phone,
          service: service,
          message: notes
        };
        fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(payload)
        })
          .then(function (res) { return res.json(); })
          .then(function (data) {
            if (status) {
              if (data && data.success) {
                status.classList.remove("form-status--error");
                status.textContent = isTh
                  ? "ส่งข้อมูลเรียบร้อยแล้ว! ทีมทนายความจะติดต่อกลับในเวลาทำการ หรือโทรสายตรง 081-833-2422"
                  : "Inquiry received! Our legal team will reply during office hours, or call 081-833-2422 directly.";
              } else {
                status.classList.add("form-status--error");
                status.textContent = isTh
                  ? "ส่งไม่สำเร็จ กรุณาโทร 081-833-2422 หรืออีเมล lawstate449@gmail.com"
                  : "Submission failed. Please call 081-833-2422 or email lawstate449@gmail.com.";
              }
            }
            if (data && data.success) form.reset();
          })
          .catch(function () {
            if (status) {
              status.classList.add("form-status--error");
              status.textContent = isTh
                ? "ไม่สามารถเชื่อมต่อได้ กรุณาโทร 081-833-2422 หรืออีเมล lawstate449@gmail.com"
                : "Connection error. Please call 081-833-2422 or email lawstate449@gmail.com.";
            }
          })
          .finally(function () {
            if (submitBtn) submitBtn.disabled = false;
          });
        return;
      }

      var subject = encodeURIComponent("Lawstate Consultation: " + service + " (" + name + ")");
      var body = encodeURIComponent(
        "Name: " + name + "\nPhone: " + phone + "\nEmail: " + email + "\nService: " + service + "\nDetails: " + notes
      );
      if (status) {
        status.textContent = isTh
          ? "เตรียมข้อความเรียบร้อย! กำลังเปิดอีเมลให้คุณ หรือโทร / WhatsApp 081-833-2422 ได้ทันที"
          : "Ready! Opening your email client — or call / WhatsApp 081-833-2422 directly.";
        status.hidden = false;
      }
      window.location.href = "mailto:lawstate449@gmail.com?subject=" + subject + "&body=" + body;
    });
  });

  // 5. Legal Insights Category Filter
  var filterBtns = document.querySelectorAll("[data-insight-filter]");
  var insightCards = document.querySelectorAll("[data-insight-cat]");
  if (filterBtns.length && insightCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cat = btn.getAttribute("data-insight-filter");
        filterBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        insightCards.forEach(function (card) {
          var match = cat === "all" || card.getAttribute("data-insight-cat") === cat;
          card.hidden = !match;
        });
      });
    });
  }

  // 6. Scroll-Reveal Choreography + Staggered Cards
  var revealTargets = document.querySelectorAll(
    ".section__head, .pillar, .engagement-card, .sector-card, .editorial-tile, .team-card, .insight-card, .region-card, .info-card, .journey-card, .step"
  );
  if ("IntersectionObserver" in window && revealTargets.length) {
    revealTargets.forEach(function (el) {
      el.setAttribute("data-reveal", "");
      var siblings = el.parentElement ? Array.prototype.slice.call(el.parentElement.children) : [];
      var idx = siblings.indexOf(el);
      if (idx > 0 && idx < 6) {
        el.style.setProperty("--reveal-delay", (idx * 70) + "ms");
      }
    });

    var revealObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -32px 0px" });

    revealTargets.forEach(function (el) { revealObs.observe(el); });
  }

  // 7. Animated Thai Law Infographics (SVG Donut Ring + Counters + Progress Bars)
  var infoSection = document.getElementById("infographic");
  if (infoSection && "IntersectionObserver" in window) {
    var infoTriggered = false;
    var infoObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !infoTriggered) {
          infoTriggered = true;

          infoSection.querySelectorAll("[data-ring-pct]").forEach(function (circle) {
            var pct = parseFloat(circle.getAttribute("data-ring-pct")) || 49;
            var circ = 440;
            circle.style.strokeDashoffset = String(circ - (circ * pct) / 100);
          });

          infoSection.querySelectorAll("[data-count-to]").forEach(function (el) {
            var target = parseInt(el.getAttribute("data-count-to"), 10) || 0;
            var suffix = el.getAttribute("data-count-suffix") || "";
            var start = 0;
            var duration = 1200;
            var t0 = performance.now();
            function tick(now) {
              var p = Math.min(1, (now - t0) / duration);
              var eased = 1 - Math.pow(1 - p, 3);
              el.textContent = Math.round(start + (target - start) * eased) + suffix;
              if (p < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
          });

          infoSection.querySelectorAll("[data-bar-width]").forEach(function (bar, i) {
            setTimeout(function () {
              bar.style.width = bar.getAttribute("data-bar-width");
            }, i * 140);
          });
        }
      });
    }, { threshold: 0.2 });
    infoObs.observe(infoSection);
  }

  // 8. Reusable Accessible Tab Controller (Journey Stepper, Team 5 vs 3, Practice 4-Tab Explorer)
  function initTabGroup(tabAttr, panelAttr) {
    var tabs = Array.prototype.slice.call(document.querySelectorAll("[" + tabAttr + "]"));
    var panels = document.querySelectorAll("[" + panelAttr + "]");
    if (!tabs.length || !panels.length) return;
    function activate(tab) {
      var target = tab.getAttribute(tabAttr);
      tabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
        t.setAttribute("tabindex", active ? "0" : "-1");
      });
      panels.forEach(function (p) {
        var hide = p.getAttribute(panelAttr) !== target;
        p.hidden = hide;
        if (!hide) {
          p.querySelectorAll("[data-reveal]").forEach(function (el) {
            el.classList.add("is-visible");
          });
        }
      });
    }
    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () { activate(tab); });
      tab.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          var next = tabs[(index + 1) % tabs.length];
          activate(next);
          next.focus();
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          var prev = tabs[(index - 1 + tabs.length) % tabs.length];
          activate(prev);
          prev.focus();
        }
      });
    });
  }

  initTabGroup("data-journey-tab", "data-journey-panel");
  initTabGroup("data-team-tab", "data-team-panel");
  initTabGroup("data-practice-tab", "data-practice-panel");
})();

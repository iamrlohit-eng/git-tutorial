document.addEventListener("DOMContentLoaded", function () {

  // ==========================================================
  // CONFIG
  // ==========================================================
  const FOX_URL = "../Images/finnickPeekingLeft-cropped.gif";

  const DEVTOOLS_GUARD = {
    enabled: true,          // set false to turn the whole guard off
    thresholdMs: 200,       // reaction time that counts as "human"
    intervalMs: 100,        // how often to check
    message: " Don't open Developer Tools. ",
    reload: true,           // redirect/reload when detected
    maxReloads: 3           // safety cap so you can't infinite-loop the tab
  };

  // ==========================================================
  // FOX EASTER EGG
  // ==========================================================
  function spawnFox() {
    const cards = document.querySelectorAll(".card");
    if (!cards.length) return;

    const card = cards[Math.floor(Math.random() * cards.length)];

    const fox = document.createElement("img");
    fox.src = FOX_URL;
    fox.className = "random-fox";

    // Position securely inside the calculated offset heights
    fox.style.top =
      Math.max(20, Math.random() * (card.offsetHeight - 100)) + "px";

    card.appendChild(fox);

    requestAnimationFrame(() => {
      fox.classList.add("show");
    });

    setTimeout(() => {
      fox.classList.remove("show");
      setTimeout(() => fox.remove(), 500);
    }, 4000);
  }

  function scheduleFox() {
    spawnFox();
    // Next appearance: 10–30 seconds
    const nextTime = 10000 + Math.random() * 20000;
    setTimeout(scheduleFox, nextTime);
  }

  // First fox after 5 seconds
  setTimeout(scheduleFox, 5000);

  // ==========================================
  // Function to Initialize Copy Buttons
  // ==========================================
  function initializeCopyButtons() {
    const codeBlocks = document.querySelectorAll(".code-block");

    codeBlocks.forEach((block) => {

      // ✅ skip blocks flagged as non-copyable
      if (block.classList.contains("no-copy")) return;

      if (!block.querySelector(".copy-btn")) {
        const copyButton = document.createElement("button");
        copyButton.className = "copy-btn";
        copyButton.innerHTML = `
        <div class="copy-icon"></div>
        <span>Copy</span>
        `;

        copyButton.addEventListener("click", function () {
          copyCodeToClipboard(block, copyButton);
        });

        block.style.position = "relative";
        block.appendChild(copyButton);
      }
    });
  }

  // ==========================================
  // Copy Code to Clipboard with Fallback
  // ==========================================
  function copyCodeToClipboard(codeBlock, button) {
    const codeElement = codeBlock.querySelector("code");
    let textToCopy = codeElement ? codeElement.innerHTML : codeBlock.innerHTML;

    textToCopy = textToCopy
      .replace(/&nbsp;/g, " ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/\n{2,}/g, "\n")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .trim();

    navigator.clipboard
      .writeText(textToCopy)
      .then(() => {
        showCopiedState(button);
        if (typeof clarity === "function") {
          clarity("event", "Code Copied");
        }
      })
      .catch((err) => {
        console.error("Clipboard API failed, falling back:", err);
        fallbackCopyTextToClipboard(textToCopy, button);
      });
  }

  function fallbackCopyTextToClipboard(text, button) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "-9999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      const successful = document.execCommand("copy");
      if (successful) {
        showCopiedState(button);
        if (typeof clarity === "function") {
          clarity("event", "Code Copied");
        }
      } else {
        throw new Error("execCommand failed");
      }
    } catch (err) {
      console.error("Fallback copy failed:", err);
      alert("Copy failed. Please select and copy manually.");
    }

    document.body.removeChild(textArea);
  }

  function showCopiedState(button) {
    button.classList.add("copied");
    // Clear inner content to give way to CSS pseudo-element styling cleanly
    button.innerHTML = "";

    setTimeout(() => {
      button.classList.remove("copied");
      button.innerHTML = `
    <div class="copy-icon"></div>
    <span>Copy</span>
    `;
    }, 2000);
  }

  // ==========================================
  // Copy title link
  // ==========================================
  window.copyLink = function (id) {
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    navigator.clipboard.writeText(url);

    const icon = document.querySelector(`#${id} .link-icon`);
    if (icon) {
      icon.classList.add("copied");
      setTimeout(() => icon.classList.remove("copied"), 1000);
    }
  };

  initializeCopyButtons();

  const downloadManualPdfButton = document.getElementById("download-manual-pdf");
  if (downloadManualPdfButton) {
    downloadManualPdfButton.addEventListener("click", function () {
      window.print();
    });
  }

  // ===================================
  // Open selected links in new tab
  // ===================================
  document.querySelectorAll("a.external-link").forEach((link) => {
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");

    link.addEventListener("click", function () {
      if (typeof clarity === "function") {
        clarity("event", "External Link Opened");
        clarity("set", "opened_link", link.href);
        console.log("Tracked link open:", link.href);
      }
    });
  });

  // ===========================
  // Microsoft Clarity Tracking
  // ===========================
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () {
      (c[a].q = c[a].q || []).push(arguments);
    };
    t = l.createElement(r);
    t.async = 1;
    t.src = "https://www.clarity.ms/tag/" + i;
    t.onload = function () {
      if (typeof clarity === "function") {
        clarity("event", "Clarity loaded");
      }
    };
    y = l.getElementsByTagName(r)[0];
    y.parentNode.insertBefore(t, y);
  })(window, document, "clarity", "script", "ub2qz9gumw");

  // ============================================
  // Observe DOM Changes to Add Copy Buttons
  // ============================================
  if (typeof MutationObserver !== "undefined" && document.body) {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length) {
          initializeCopyButtons();
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  // ==========================================================
  // SHARED: disabledEvent helper (from the devtools snippet)
  // ==========================================================
  function disabledEvent(e) {
    if (e.stopPropagation) {
      e.stopPropagation();
    } else if (window.event) {
      window.event.cancelBubble = true;
    }
    e.preventDefault();
    return false;
  }

  // ==========================================
  // Copy Protection Handlers
  // ==========================================
  document.addEventListener("contextmenu", function (e) {
    if (isProtectedTarget(e)) {
      e.preventDefault();
      showCopyNotice();
    }
  });

  document.addEventListener("keydown", function (e) {
    const key = (e.key || "").toLowerCase();

    // Block F12  (keyCode 123)
    if (key === "f12" || e.keyCode === 123) {
      disabledEvent(e);
      showCopyNotice();
      return;
    }

    // Block Ctrl+Shift+I / J / C  (Inspect / Console)
    // keyCodes 73 / 74 / 67 kept for parity with the old snippet
    if (
      e.ctrlKey && e.shiftKey &&
      (["i", "j", "c"].includes(key) || [73, 74, 67].includes(e.keyCode))
    ) {
      disabledEvent(e);
      showCopyNotice();
      return;
    }

    // Block Ctrl+S (Save)
    if ((e.ctrlKey || e.metaKey) && (key === "s" || e.keyCode === 83)) {
      disabledEvent(e);
      showCopyNotice();
      return;
    }

    // Block Ctrl+U (View Source)  (keyCode 85)
    if (e.ctrlKey && (key === "u" || e.keyCode === 85)) {
      disabledEvent(e);
      showCopyNotice();
      return;
    }

    // Block the rest of the restricted keys on protected targets
    const restrictedKeys = ["c", "x", "v", "p", "s", "i", "u"];
    if ((e.ctrlKey || e.metaKey) && restrictedKeys.includes(key)) {
      if (isProtectedTarget(e)) {
        disabledEvent(e);
        showCopyNotice();
      }
    }
  });

  document.addEventListener("dragstart", function (e) {
    if (isProtectedTarget(e)) {
      e.preventDefault();
      showCopyNotice();
    }
  });

  document.addEventListener("selectstart", function (e) {
    if (isProtectedTarget(e)) {
      e.preventDefault();
    }
  });

  // Plain right-click block (from the devtools snippet).
  // Kept separate so it fires even on non-protected targets.
  document.addEventListener(
    "contextmenu",
    function (e) {
      e.preventDefault();
    },
    false
  );

  function showCopyNotice() {
    const notice = document.getElementById("copyNotice");
    if (notice) {
      notice.style.display = "block";
      setTimeout(() => {
        notice.style.display = "none";
      }, 2000);
    }
  }

  // ==========================================================
  // DEVELOPER TOOLS DETECTION  (merged from the second snippet)
  // ==========================================================
  let before = null;
  let after = null;

  function handleDevtoolsDetected() {
    // Optional message (document.write would nuke the page, so we
    // only use it if you really want the "scorched earth" version)
    // document.write(DEVTOOLS_GUARD.message);

    if (DEVTOOLS_GUARD.reload) {
      let reloads = 0;
      try {
        reloads = parseInt(sessionStorage.getItem("dtgReloads") || "0", 10);
      } catch (err) {
        reloads = 0;
      }

      if (reloads < DEVTOOLS_GUARD.maxReloads) {
        try {
          sessionStorage.setItem("dtgReloads", String(reloads + 1));
        } catch (err) { /* storage blocked – ignore */ }

        self.location.replace(
          window.location.protocol +
          window.location.href.substring(window.location.protocol.length)
        );
      }
    }

    DEVTOOLS_GUARD.enabled = false; // stop the loop once triggered
  }

  function check() {
    if (!DEVTOOLS_GUARD.enabled) return;

    console.clear();

    before = new Date().getTime();
    debugger;
    after = new Date().getTime();

    if (after - before > DEVTOOLS_GUARD.thresholdMs) {
      handleDevtoolsDetected();
      return; // don't reschedule once we've reacted
    } else {
      before = null;
      after = null;
      // Removed the invalid 'delete' statements here
    }

    setTimeout(check, DEVTOOLS_GUARD.intervalMs);
  }

  check();

  // Reset the reload counter after a clean session
  window.addEventListener("load", function () {
    setTimeout(function () {
      try {
        sessionStorage.removeItem("dtgReloads");
      } catch (err) { /* ignore */ }
    }, 3000);
  });

});


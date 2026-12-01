// Monitoring Coverage Analyzer - page behaviour.
//
// Loaded as an external file (served below check_mk/local/) instead of
// inline event handlers: Checkmk 3.0 rejects on* attributes when rendering
// and targets a Content-Security-Policy of script-src 'self'. Works the same
// on Checkmk 2.5. All handlers are delegated on document, so the position of
// the <script> tag in the page does not matter.
(function () {
    "use strict";

    var searchTimer = null;

    function caretToEnd(el) {
        try {
            var n = el.value.length;
            el.setSelectionRange(n, n);
        } catch (e) {
            // input types without selection support
        }
    }

    document.addEventListener("click", function (ev) {
        var t = ev.target;
        if (!t || !t.closest) {
            return;
        }

        // Expand / collapse the per-host detail row.
        var toggle = t.closest("[data-mca-toggle]");
        if (toggle) {
            ev.preventDefault();
            var row = document.getElementById(toggle.getAttribute("data-mca-toggle"));
            if (row) {
                var show = row.style.display === "none" || row.style.display === "";
                row.style.display = show ? "table-row" : "none";
                toggle.textContent = show ? "\u25bc" : "\u25b6";
            }
            return;
        }

        // Sortable column header: the whole cell is clickable.
        var sortTh = t.closest("[data-mca-href]");
        if (sortTh) {
            window.location.href = sortTh.getAttribute("data-mca-href");
            return;
        }

        // "Re-run analysis": double-submit guard and spinner. The button is
        // disabled only after the click has started the submission, so its
        // value (_analyze) is still sent.
        var rerun = t.closest("[data-mca-rerun]");
        if (rerun && rerun.form) {
            var form = rerun.form;
            if (form.getAttribute("data-mca-busy")) {
                ev.preventDefault();
                return;
            }
            form.setAttribute("data-mca-busy", "1");
            setTimeout(function () {
                rerun.disabled = true;
            }, 0);
            var running = document.getElementById("mca_running");
            if (running) {
                running.style.display = "inline";
            }
        }
    });

    // Search field: filter while typing (short delay, then submit).
    document.addEventListener("input", function (ev) {
        var el = ev.target;
        if (!el || !el.hasAttribute || !el.hasAttribute("data-mca-autosubmit") || !el.form) {
            return;
        }
        var form = el.form;
        clearTimeout(searchTimer);
        searchTimer = setTimeout(function () {
            form.submit();
        }, 600);
    });

    // Search field: cursor at the end when focused (autofocus after filtering
    // would otherwise put it at the start).
    document.addEventListener("focusin", function (ev) {
        var el = ev.target;
        if (el && el.hasAttribute && el.hasAttribute("data-mca-caret-end")) {
            caretToEnd(el);
        }
    });

    // autofocus may already have happened before this file was evaluated.
    function fixInitialFocus() {
        var el = document.activeElement;
        if (el && el.hasAttribute && el.hasAttribute("data-mca-caret-end")) {
            caretToEnd(el);
        }
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", fixInitialFocus);
    } else {
        fixInitialFocus();
    }
})();

# Changelog

## Unreleased

- Fix the analysis page crashing on current Checkmk 3.0 daily builds, which
  reject inline event handlers (`onclick`, `oninput`, ...). All page
  interaction now lives in an external JavaScript file bound via `data-*`
  attributes, so the page also works under a strict Content Security Policy.
  Behaviour on Checkmk 2.5 is unchanged.

## 1.0.2

- Fix a whole remote site being reported as "Agent output from remote site:
  unavailable ... Read timed out" when a single host takes longer than 60 s
  to deliver its agent output. The read timeout now only affects that host:
  it is shown as "timeout, analysis incomplete" with a hint on how to check
  it manually, while all other hosts of the site are analyzed normally.
  Connection errors still mark the whole site as unavailable.
- Fix the analysis page failing on newer Checkmk 3.0 builds, whose
  `begin_form()` no longer accepts `onsubmit`: the double-click guard and
  the progress indicator of "Re-run analysis" are now attached to the
  button itself.

## 1.0.1

- Fix "'HTMLGenerator' object has no attribute 'javascript'" on Checkmk 3.0:
  the page no longer uses `html.javascript()`, which 3.0 removed. The auto
  reload during a running analysis uses Checkmk's own
  `immediate_browser_redirect()`; the search field gets its focus via
  `autofocus`.
- Fix "register() missing 1 required keyword-only argument: 'debug'" on
  Checkmk 3.0: the analysis run (mcactl) passes the new `debug` argument to
  `main_modules.register()` only where Checkmk expects it.
- Fix "MCA setup user rules applied: 0 rule(s) - error: ImportError(cannot
  import name 'folder_tree' ...)" on newer Checkmk 3.0 builds, which replaced
  `folder_tree()` with `make_folder_tree(config)`: the page now uses whichever
  of the two exists.

## 1.0.0

- Initial release.

---
this_file: WORK.md
---

# Work

## 0.4.2 reformat repair and release

The 0.4.1 commit was a formatter pass that broke content. The demo Markdown, the theme's
partial templates and the starter and fixture templates are back to their pre-format text.
Formatted CSS, JS and example HTML stay as they are: example HTML feeds the Tailwind scan,
and restoring it would change the published 0.4.2 `components.css`. Tests now accept either
quote style and padded cells.

Results: `./build.sh` exit 0 and 0 broken links in 86 pages, with the CDN guard passing
against the published 0.4.2 tree. Node tests: 62/62. Python tests: 248/248. Tabs,
admonitions and footnotes render on the demo pages again.

Released as v0.4.2. CI passed on 1bd95a8, and `check:release` and `twine check --strict`
passed. The `pypi-upload.yml` publish job failed with `invalid-publisher`, because PyPI has no
trusted publisher for `Fontlab/fontlab-www-docstheme` / `pypi-upload.yml` / environment
`pypi`. The v0.4.1 run failed earlier, at its build step. The 0.4.2 wheel and sdist, built
from the clean tag, were uploaded with `uv publish`. A fresh install of `fly-january==0.4.2`
from PyPI builds the starter site with `--strict`.

The trusted publisher was then registered with `pypitrust setup Fontlab/fontlab-www-docstheme
--package fly-january --workflow pypi-upload.yml --skip_workflow`. A rerun of the v0.4.2 publish
job then passed: it authenticated over OIDC and skipped the existing files. Tag pushes now
publish on their own.

## 0.4.2 label centring

Buttons, fields, selects and choices on the Compare pages now centre their capitals optically. Capital centre minus box centre, measured from ink at 2x and 4x:

- Outlined buttons: -3.0px at HEAD, 0.0px now.
- Text fields: -2.0px at HEAD, 0 to +1px now.
- Selects: -1.75px at HEAD, +0.25px now. The label is level with the chevron.
- Choice marks: 1.4–2.9px off at HEAD, within 0.5px now.
- Icons inside `.md-button`: they stay centred, with icon minus capitals within 0.6px.
- Wrapped buttons: gaps were 1.5–4px, now 13–16px.

The build exited 0 and the strict site build found 0 broken links in 86 pages. Node tests: 46 pass and 16 fail, against 23 failures at HEAD. Python tests: 242 pass and 6 fail, the same failures as HEAD. `verify:fly`: 323 ok and 16 FAIL, none involving buttons, fields or choices. `verify-fly-components`: the same two duplicate-ID failures as HEAD. The remaining failures came from the 0.4.1 reformat and are fixed in the section above.

## 0.4.0 preparation

Updated the light navigation sheets and shadow tokens, added remote Fly asset delivery,
and built the 0.4.0 CDN directory and latest alias. All 84 manifest sizes and hashes
matched disk, including 12 identical files in each of the two release directories.

The build exited 0. All 62 Node tests and 248 Python tests passed. The strict site
build checked 8,720 internal links on 86 pages with zero broken. The orchestrator ran
`npm run verify:fly` outside the sandbox. It exited 0 with 351 assertions passing.

## 0.3.0 release-gate review, round 4

Buttons can grow when labels wrap. Native admonitions and disclosures use the
body or margin-aside size. Prose styling permits ordinary site overrides, and
the CSS test checks every selector branch that uses `!important`. The field
guide has browser assertions for the Basecoat menu, popover, toast and pagination
faces. The destructive colour pair passes the contrast unit test in both schemes.

The build and 61 Node tests exited 0. Frozen Python tests passed 235/235 with
`UV_OFFLINE=1` using cached build dependencies. The strict demo build checked
8,719 internal links on 86 pages with zero broken. Outside the sandbox,
`npm run verify:fly` (agent-browser) exited 0 with all assertions ok, including
`compare.buttons.labels-fit@390` and the four field-guide control-face checks.
A separate scoped re-review approved all eleven items.

## 2026-11-24 housekeeping

0.3.0 remains unreleased. The original release and local rollout receipts are summarised in CHANGELOG.md. PLAN.md tracks delivery, outstanding strict rebuilds, the two live rsync holds and worktree integration. The next release tag triggers PyPI Trusted Publishing once the owner configures the publisher.

Housekeeping checks passed: actionlint, 61 Node tests, 235 Python tests and `git diff --check`. The Python package-build test needed the writable worktree uv cache. No hosted publish run was attempted.

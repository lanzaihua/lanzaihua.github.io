# Four-subject mistake notebook

<!-- locale-links:start -->
[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Русский](README.ru.md)
<!-- locale-links:end -->

> **Current site guide** — This study aid covers four subjects. Formal account registration, sign-in and account cloud sync are not open; current study features require no account. The bank contains 15,010 questions and 118 templates, divided by subject. Complete ten-language bank and interface coverage is still in development.

## Quick start

1. **[https://lanzaihua.github.io](https://lanzaihua.github.io)** — Open the live website. GitHub Pages is published from the main branch by Actions. To run locally, execute `npm run build` and open `dist/index.html`.
2. Choose a subject and add a mistake manually or use AI-assisted entry.
3. Attempt the exercise first, then compare the standard solution, detailed explanation and template. Practise similar exercises from the question bank.

Release history: [Release](https://github.com/lanzaihua/lanzaihua.github.io/releases/tag/v2027.01.02) · [source.zip](https://github.com/lanzaihua/lanzaihua.github.io/releases/download/v2027.01.02/source.zip).

This edition retains the single daily version v2027.01.02 and includes the updates below for 2027-01-02. See the actual GitHub Release record for publication time, downloads and checksums. The site build is shown in the badge above. The detailed guide is generated from this README and opens inside the main site.

| For | Included | Data storage |
|---|---|---|
| University algebra, analysis, analytic geometry and economics: mistake review and exam preparation | **118** solution templates · **8350** exam-style questions (including 100 supplementary economics questions) + **1876** textbook exercises + **4784** workbook exercises · unified notebook | IndexedDB by default; export/import JSON backups |

## Four subjects

| Subject | Main topics | Templates | Question bank |
|---|---|---:|---:|
| Advanced algebra | Determinants, matrices, linear systems, vector spaces, linear transformations, eigenvalues, quadratic forms, Euclidean spaces | 52 | 2429 |
| Mathematical analysis | Limits, continuity, derivatives, integrals, series, multivariable calculus, line and surface integrals | 29 | 8352 |
| Analytic geometry | Vectors and coordinates, planes and spatial lines, cylindrical and conical surfaces, surfaces of revolution, conics and quadrics | 13 | 1241 |
| Western economics | Supply and demand, elasticity, consumers, producers, costs, market structure, market failure, GDP, IS–LM, AD–AS, unemployment, inflation, growth | 24 | 2988 |
| **Total** | | **118** | **15010** |

Each subject has a separate notebook, numbering, chapters, templates and question bank.

## Features

### Recording mistakes

- Each notebook has unique IDs such as algebra <code>A-001</code>, analysis <code>M-001</code>, geometry <code>G-001</code> and economics <code>E-001</code>.
- Record the original problem, exam-ready solution, detailed analysis, answer, template, chapter, key concepts, difficulty and cause of error.
- Mastery status updates home and subject statistics.
- Filter by keyword, chapter, cause, template, difficulty or status. Edit, delete or expand entries to read them.

### Templates and question bank

- Browse 118 templates by subject and chapter. Jump directly from the chapter index.
- Each template gives recognition cues, the preferred method, a step outline and common pitfalls.
- Explore 8350 exam-style problems (including 100 supplementary economics questions), 1876 textbook exercises and 4784 workbook problems. Expand each for a standard solution, analysis, answer, key steps and pitfalls.
- Copy Markdown source or create read-only links for templates, questions and mistakes.
- The shared drawing board supports points, segments, lines, circles, polygons, vectors, functions, parametric curves, conics, regions and text. Add figures to questions, solutions, analyses, mistakes, papers, exams and shared links. DOCX embeds PNG files. The 8350 base questions follow a chapter quota at each 1–5★ level of 10 objective, 10 fill-in and 10 open-response problems, including 100 supplementary economics questions in the base count. The 1876 textbook and 4784 workbook exercises fall outside the quota.
- Analysis exercises for chapters 1–23 were entered from page images. The Demidovich collection includes 3861 originally numbered problems, with 273/820 from volume 1 and all recoverable problems from volumes 2–6. Algebra textbook items map to problem numbers. Study guides and selected exercises include recoverable items. See the [coverage matrix](docs/audit/BANK-INGEST-COVERAGE.md) for each source.

### Unified notebook

- **Handwritten notebooks** support pens, highlighters, erasers, straight lines, lasso, 10 paper styles, multiple pages, text and images.
- **Knowledge notes** support Markdown, <code>[[links]]</code>, backlinks, tags, full-text search and a relationship graph.
- **Shared search** works across All, Notebooks and Knowledge notes.
- **Smart scanning** offers automatic cropping, filters, rotation, continuous multipage scanning, OCR and PDF export after saving.
- **Transfers** turn images and PDFs into pages, export PNG/PDF and include data in JSON backups.

### AI-assisted entry

Configure a model, then type a problem or upload its image to generate an exam-ready solution, detailed explanation, answer, four template sections and 1–2 variations together.

- Settings provide OpenAI-compatible endpoints, DeepSeek (including the legacy Harness configuration), Claude, Gemini, Grok, Qwen and Moonshot Kimi. Actual availability depends on provider permissions, region and connectivity.
- With optional diagnosis, the model first identifies the incorrect step, underlying obstacle, correction and prevention, then gives the standard solution.
- DeepSeek notices use official weekday peaks of 09:00–12:00 and 14:00–18:00. Weekends and statutory holidays are off-peak all day.
- During peak hours, stage questions and images locally and send them later off-peak.
- New mistakes may enter the local autocomplete queue; the queue persists when the page closes and continues on reopening.



### Final review

- In Study statistics, open a subject by error cause or chapter and choose Practise these again to work through the filtered results. Practice progress stays in this round. Daily check-ins belong to the review plan.
- Start question-by-question review shows the prompt and original figures. Write an answer or derivation before expanding the explanation. Compare this attempt, your original mistake and the standard solution. Rate yourself using each level’s next review date. Drafts remain for this round.
- Review plans, paper creation and mock exams have separate entries. Chapters and exam dates determine daily concepts, textbook sections, all answer templates, examples with standard solutions, templates, analyses and pitfalls, plus memory aids and exam advice.
- With AI configured, Personalize with AI rearranges daily units by chapters, date and duration. The local bank validates chapters, templates and IDs. Failure or timeout retains the local plan. Restore it with one click.
- Add mistakes and bank questions to materials. Select papers by duration and chapters. Smart allocation caps objective items at 7 points, weights open responses by difficulty and totals 100. Adjust marks manually.
- Edit questions, answers and scores online. Reorder, add or remove questions.
- Markdown + LaTeX renders AI grading errors, key steps, pitfalls and your answers. Saving mistakes retains choices, wrong selections, responses and obstacles without exposing raw $$...$$. Handwriting travels with the question as a white-background PNG for transcription before grading. Unrecognized work receives conservative review.
- Export DOCX or open Print to save a PDF.

### Writing guidelines

- **Academic content** uses formal, precise and restrained prose for questions, proofs, solutions, analyses, templates and concepts. Follow target-language textbooks and journals. Avoid slang, playful expressions, exclamations and emoji.
- **Welcome, reminders and questions** address readers warmly and specifically in guidance, confirmations and empty states. Avoid commands, blame and exaggerated promises.
- Interface translation and AI generation use the same tone rules; the translation cache is version 11.

### Data, backups and languages

- Without a self-hosted sync connection, study records remain in this browser; export a backup before changing devices or clearing site data. Long and short shares are independent of account sync; people holding a public link can read what you share. Configure your own AI provider and keys, which may incur charges; verify model output. Formal account cloud keys, the account recycle bin and their legal versions are not open.
- Default JSON backups contain user mistakes, custom templates and questions, notes and settings. The page supplies 15010 built-in questions and 118 templates. Backups exclude them and imports cannot roll them back. Merge or replace user data.
- Current-language backups pretranslate content according to existing configuration and export compressed .json.gz files.
- Simplified Chinese is built in and Traditional Chinese is partly built in. The other eight interface languages require configured AI generation and caching; without AI, Simplified Chinese still works. Language selection persists; the interface, bank, guide, notes and dialogs share the v11 cache.
- The in-app detailed guide, README and release notes provide ten built-in languages, independently selectable without AI. Exactly matched release-notification entries use the same translations. Ten-language coverage of other screens, the question bank, concepts and user content is not yet complete.

- GitHub Pages needs a connection on first visit. IndexedDB caches questions by subject, updates on build changes and can reuse the previous cache offline. Textbook skills download when concept search or AI first needs textbook material. The single file embeds them.

## Interface

<p align="center"><sub>Overview · Notebook · Templates · Standards</sub></p>

<table>
<tr>
<td width="50%"><img src="assets/v2/20261127-overview.png" alt="Overview" width="100%"><br><sub><b>Overview</b> · Chapters, mastery and error causes</sub></td>
<td width="50%"><img src="assets/v2/20261127-notes.png" alt="Notebook" width="100%"><br><sub><b>Notebook</b> · Handwriting and Markdown knowledge notes</sub></td>
</tr>
<tr>
<td width="50%"><img src="assets/v2/20261127-templates.png" alt="Templates" width="100%"><br><sub><b>Templates</b> · Chapter index and two-column cards</sub></td>
<td width="50%"><img src="assets/v2/20261127-guide.png" alt="Standards" width="100%"><br><sub><b>Standards</b> · Five essentials, numbering and review intervals</sub></td>
</tr>
</table>

<p align="center"><img src="assets/v2/20261127-final.png" alt="Final review" width="860"><br><sub><b>Final review</b> · Plans, papers and timed exams</sub></p>

<p align="center"><img src="assets/v2/20261127-welcome.png" alt="First visit notice" width="820"><br><sub><b>First visit</b> · A one-time reminder when AI is unconfigured</sub></p>

## Screen support

| Device | Viewport | Layout |
|---|---|---|
| Phone | 390 × 844 | One column, compact bar, wrapping actions, collapsed bank filters and internal dialog scrolling |
| Portrait tablet | 834 × 1112 | Hidden sidebar, settings width 780 and two-column history |
| Landscape tablet | 1112 × 834 | Settings width 860 and two-column history |
| Desktop | 1440 × 1000 | Limited body width, settings width 860 and two history columns at width 860 |

Long math scrolls inside its container without widening the page. On phones standards and statistics turn rows into cards that need no sideways dragging.

<details>
<summary><b>Commands for checking responsive layouts</b></summary>

    npm ci
    npx playwright-core install --with-deps chromium
    npm run qa:responsive

Across eight viewports check home, overviews, mistakes, templates, bank, standards, notes, finals, settings and history. Exercise subject links, sources, chapters and sections, the exam chapter dialog, note creation and backup import/export.

</details>

## Data and privacy

Without a self-hosted sync connection, study records remain in this browser; export a backup before changing devices or clearing site data. Long and short shares are independent of account sync; people holding a public link can read what you share. Configure your own AI provider and keys, which may incur charges; verify model output. Formal account cloud keys, the account recycle bin and their legal versions are not open.

## Administration and time

Announcements and management are separate from private study records; only authorized administrators can operate the management tools. Announcement translation supports ten languages within a server-side daily quota; the administrator reviews translations and publishes them. Site times use the device time zone, security and expiry use the server clock, and repository dates use Beijing time.

## Release notes

### 2027-01-02 · Note saving and site guide

**11 items · 11 groups**

Improves knowledge-note save confirmation, the detailed site guide and announcement translation. Formal account sync on the main site remains closed.

| Group | Changes |
|---|---|
| **Appearance** | Management and the original announcement entrance support system, light and dark themes. Switching preserves the current administrator session and draft translations; appearance preferences are stored locally. |
| **Translation quota** | Displays the server-confirmed remaining attempts and next reset time in the device time zone. Automatic translation is disabled when the quota is exhausted; manual entry remains available. Refreshing the quota preserves draft translations. The daily limit and public account services are unchanged. |
| **Management centre** | After administrator signature verification, eight modules are available: announcement management, announcement service status, announcement operation records, releases and bank, public service checks, maintenance control, maintenance audit and bank structure checks. Maintenance pauses only new announcement publishing and automatic translation; reading published notices and emergency withdrawal remain available. No private accounts, mistakes or API keys are accessed. |
| **Announcement translation** | The announcement backend uses a revised translation model and strictly checks results in ten languages. The existing server-side daily quota remains; the administrator reviews and publishes the translations. |
| **Note saving** | Knowledge notes distinguish saving, saved and not yet saved. Switching notes, returning to the library or hiding the page attempts immediate saving. Keep the page open if writing is unconfirmed. This confirms local storage, not cloud sync. |
| **Site guide** | The detailed introduction under Conventions uses an in-site reading page generated from the same repository README. Only that page links to the GitHub README source; the home page does not link directly. |
| **Guide entrance fix** | The detailed introduction at its original home-page position and style, and the entrance under Conventions, both open an in-site dialog without navigating to a separate page. The guide comes directly from the repository README; its only GitHub README source link is inside the guide. |
| **Ten-language documentation** | README and release notes include Simplified Chinese, Traditional Chinese, English, German, French, Japanese, Korean, Spanish, Portuguese and Russian, with independent in-site language selection. All historical update groups were checked against the source. Account cloud sync remains closed. |
| **Navigation fixes** | Fixes mismatches between the URL and displayed page during slow question-bank loading or local-state updates from another tab. The in-site guide no longer changes the URL; share management, subject navigation, back/forward and refresh retain the corresponding page. |
| **Question bank and figures** | Corrects derivations and endpoint convergence for nine power-series problems MA-6582–MA-6590 and adds exact function and partial-sum curves. Original questions and answers are unchanged; only their explanations and figures are improved. |
| **Built-in bank translations** | Adds verified ten-language content for 843 questions whose source digests exactly match the existing originals. Supports browsing, search, solutions, Markdown copying, long-link sharing and offline reading. Unverified translations retain the original text with an explicit label. Original questions, answers, production accounts and the sync backend are unchanged. |

<details>
<summary>Historical releases · 37</summary>

### 2027-01-01 · Date and sync status fixes

**3 items · 3 groups**

Corrects dates and sync status messages and adds an independent announcement management entrance for authorized administrators only.

| Group | Changes |
|---|---|
| **Dates** | Dates without times are not assigned invented times. Newly entered explicit times are converted from the device time zone to ISO timestamps, representing the same instant across devices. Known historical dates are unchanged. |
| **Sync status** | The main site explicitly says account cloud sync is not open. The footer no longer permanently says locally saved; self-hosted sync continues to show its actual state. This release does not open registration or account cloud sync or change the backend. |
| **Announcements** | The independent /admin entrance is restricted to authorized administrators, matches the main site design and separates announcement management, service status and operation records. It supports manual entry in ten languages, review, publishing and withdrawal without accessing private user data. The original entrance remains compatible; only pre-enrolled administrators hold credentials, and public pages no longer generate credentials. Notices can take effect immediately or on a schedule; after a definitive rejection, edit and retry. A free model supports translation in ten languages while preserving the original, splitting long content, explaining failures and protecting drafts. Administrators review each translation before publishing. The notification centre has a separate Announcements category. |

### 2026-12-09 · Practice by cause of error and self-tests on the same concept

**5 items · 5 groups**

Learning statistics now support one-question-at-a-time practice by cause or chapter, 3 priority questions and same-concept self-tests in Mathematical Analysis.

| Group | Changes |
|---|---|
| **Tagging mistakes** | Expand a record to mark its cause. Each subject offers common tags. Statistics and filters include subject-specific tags, imported tags and untagged problems. |
| **Practice from statistics** | Open the subject’s mistakes from a cause or chapter distribution and work through the filtered results individually. Chapters with identical names count separately by subject. Finishing a round restores the original filter. |
| **Compare solutions** | Write your answer or derivation before revealing the original error, figure and model solution. The four daily self-assessment levels show projected next review dates. |
| **Top 3 questions** | The daily plan prioritizes up to 3 mistakes due earliest. Skipped questions and those outside the round stay queued. |
| **Same-concept self-tests** | Choose another problem testing the same concept beneath a Mathematical Analysis explanation. If none matches, other concepts in the chapter are excluded. Answers start collapsed. Self-assessment leaves the original mastery and schedule unchanged. |

<img src="assets/v2/20261209-changelog.png" alt="Updates and collapsed history" width="820">

### 2026-12-07 · Lighter startup and question corrections

**3 items · 3 groups**

The online edition loads textbook packs on demand, corrects 6 Advanced Algebra problems and updates coverage notes.

| Group | Changes |
|---|---|
| **Initial load** | GitHub Pages loads textbook packs on first use of knowledge search or AI features needing textbook content. The single-file edition still embeds them. |
| **Question corrections** | Completed conditions, resolved single-choice ambiguity and updated solutions and explanations in 6 Advanced Algebra problems. |
| **Coverage** | Demidovich volume 1 includes 273 exercises with original numbers. Recoverable exercises in volumes 2–6 have been entered. |

### 2026-11-30 · Review by date and sharing fixes

**7 items · 7 groups**

Browse plans and due mistakes by date. Duplicate update notices were removed and links, sharing feedback and mistake navigation improved.

| Group | Changes |
|---|---|
| **Combined review** | Today’s plan and due mistakes use the device date. Only today opens initially. Change dates to see other schedules and upcoming work. Pages show at most 8 mistakes with chapter references and plan settings collapsed. |
| **Notifications** | New changes on the same day update the existing notice. Four category filters support keyboard navigation. Deleted update notices stay deleted after refresh until actual new changes appear. |
| **Sharing** | Short-link retrieval bypasses stale browser caches. Switching shares quickly prevents late requests from overwriting the active share or verification result. Pages distinguish read-only preview from import. Copy failures offer manual copying. Success reports actual save status. Timed-out short-link response bodies are retried. |
| **Startup** | Home and the four subjects appear first. Actual counts follow after the bank loads. |
| **Duplicate exam questions** | Standard mock papers compare prompts across formats to exclude duplicates between objective and written sections. |
| **Local service** | Local access remains available when network interfaces cannot be listed. Hostnames from unknown origins are still rejected. |
| **Mistake navigation** | Malformed identifiers in mistake links still allow opening and browsing the list. |

### 2026-11-29 · Restoring short links and adding the review queue

**8 items · 8 groups**

Restored GitHub Pages and short links. Improved long and short link management, review queues, mock-exam navigation and knowledge-note graphs.

| Group | Changes |
|---|---|
| **Short links** | GitHub Pages switched to Actions publishing and the main entry reopened. Short links use an HTTPS API. Creation supports time-limited proof of work with server-side signature and origin checks and rate limits. |
| **Lifetime** | Choose a preset or custom lifetime from 10 seconds to 3 years, or a permanent link. Creation shows expiry. Revoke links in My Shares. |
| **Verification** | Before upload, see challenge status, build ID and revocation instructions. Historical millisecond timestamps are normalized before checking status. Network failures allow retries. Expired and revoked shares hide Import. |
| **My Shares** | Filter by link length and return to the original list after viewing. Long links require no upload. Open the complete URL on another device. |
| **Relationship graph** | Long explanations wrap and subjects have distinct legend colors. Dense graphs show fewer inferred edges while keeping explicit wikilinks. |
| **Exam navigation** | Question jumps account for the actual sticky header height so the target prompt stays visible. |
| **Review** | The queue lists today’s due and overdue mistakes with individual self-assessment and daily goals. Four grades adjust the next interval. |
| **Security** | Validated graph and notebook colors and document image addresses. Tightened build escaping, cache writes and CI dependencies. |

### 2026-11-28 · Short sharing links and illustrations

**5 items · 5 groups**

Seven content types support sharing with optional 9-character links. Added plotting and relationship graphs. Refined duplicate checks for AI entry and papers, exam bottom controls and notification filters. 262 tests passed. Pages publication for this site was pending.

| Group | Changes |
|---|---|
| **Share links** | Copy a link to a bank problem, mistake, template, practice paper, exam record, handwritten notebook or knowledge note. Compressed URL content opens as a read-only question, solution, paper or notebook independently of the sender’s IndexedDB, without writing viewer data or including AI keys. |
| **Short links** | All seven types can use 9-character links. With explicit permission, compressed content goes to Cloudflare Worker and D1 for reading on any device. The revocation token stays local. Revocation clears the cloud payload immediately. Without configuration, short links turn off and long links remain. |
| **Plotting** | All four subjects support points, segments, lines, circles, polygons, vectors, functions, parametric curves, conics, regions and text. Prompts, standard solutions, explanations, mistakes, papers, exams and shares support figures. DOCX embeds PNGs. Restore the three-step introduction in Settings. The first 11 representative conic, analysis function and economics IS–LM exercises received plots checked for equation residuals. Added 6 quadric 3D wireframes including a paraboloid of revolution, cone, two-sheet hyperboloid, elliptic and hyperbolic paraboloids, bringing 3D surface questions to 8. |
| **Relationship graph** | Knowledge notes infer links from subjects, chapters, 574 concepts and text tags. Explicit [[wikilinks]] keep direction. Inferred edges require a shared concept, chapter, tag or strong textual similarity. Broad subject tags alone are insufficient. Nodes arrange themselves around labels. Drag or zoom with the wheel, click for evidence and double-click to open. Phones open directly on the canvas with a single route back to editing. |
| **Interaction** | Read-only shares of all seven types import into the appropriate library in one click. Built-in duplicates are rejected. Transfer questions between mistakes and the bank. AI intake and paper generation first deduplicate prompts above 50% similarity. Exam bottom buttons have margins. At 360px the four filters form a 2×2 grid. Same-day updates revise existing groups in one notice without resending. Settings adds Plotting and Notes. Hints return to their proper position. Both note types can insert plots directly. The 3D bank contains 8 surface problems (GE-TX201/GE-TX188 and 6 quadrics). |

<img src="assets/v2/20261128-changelog.png" alt="Sharing, drawing board and graph updates" width="820">

### 2026-11-27 · Volume one additions and bank completion

**1 items · 1 groups**

The bank reached 15,010. Adding 102 from Demidovich volume 1 brought volume 1 to 273/820. Individual review and difficulty checks reported 0 issues. 232 tests passed.

| Group | Changes |
|---|---|
| **Volume 1** | Demidovich increased from 171 to 273 of 820 questions. The 273 include 102 additions. Only exact duplicates and irrecoverable OCR were skipped. Explanations flag original printing errors. |

<img src="assets/v2/20261127-changelog.png" alt="Volume one additions and bank refinements" width="820">

### 2026-11-22 · Notifications, difficulty and bank completion

**9 items · 9 groups**

The bank reached 14,908 with 168 selected algebra exercises, 3 study-guide supplements and 1,314 from Demidovich volumes 5–6 (3,759 across six volumes). Fixed filters, stars, AI protocols and DOCX. Individual review finished and 231 tests passed.

| Group | Changes |
|---|---|
| **Six volumes** | Checked volumes 5–6 against page images. Added 1,314 exercises (753 in volume 5 and 561 in volume 6), reaching 3,759. Skipped duplicates and noted printing errors in explanations. |
| **Selected exercises** | The third Advanced Algebra selection added 168 examples after checking all ten chapters and excluding duplicates and incomplete OCR without guessing. Algebra rose from 2,258 to 2,429 and the bank to 14,908. |
| **Study guide** | Checked fourth-edition supplements by number. Chapter 2 problem 5 and chapter 4 problems 3 and 8 supplied 3 problems on finite differences of a binomial determinant, a rank identity for $A^2=E$ and shear decomposition of a second-order unimodular matrix. The circuit in chapter 2 problem 6 was unreadable and logged as skipped. |
| **Notifications** | Four categories occupy a fixed row that long lists cannot compress or clip. Filtering, expanding and deleting keep controls in place. Deleted or missing older update notices reappear next time. |
| **Difficulty** | Recalibrated all 14,908 problems from 1–5 stars by prompt, subquestions, keywords and solution length within chapter and type, with at least 10 per level. Cards, filters and paper generation share the rating. |
| **Full review** | An independent shard review of 14,908 problems corrected answers, choices and unclear explanations. A separate log records 148 ambiguous prompts or options. No claim of error-free coverage was made. |
| **Custom protocols** | Custom OpenAI-compatible and Anthropic-compatible settings accept a manual base URL and model name. Blank model lists avoid assigning another provider’s model. New compatible APIs require no code change. |
| **Export** | DOCX handles calligraphic letters, bidirectional arrows, binomial coefficients, accents and large operators. Multi-character superscripts are no longer clipped. A stratified sample of 71 problems produced 68 pages each in Word and WPS with 0 residual LaTeX commands and 0 overflows on page-by-page inspection. |
| **Regression checks** | Real-browser checks require all four filters to remain fully visible in the notification panel and update reminders. Added a difficulty audit and 231 regressions. Rendering, strict QA, LaTeX and terminology checks across 14,908 problems reported 0 issues. |

<img src="assets/v2/20261122-changelog.png" alt="Notifications, difficulty and bank refinements" width="820">

### 2026-11-21 · Bank additions and export corrections

**14 items · 14 groups**

The bank reached 11,921 with 943 from Demidovich volumes 1–2, 239 from Analysis chapters 18–23, 157 selected exercises and 26 algebra textbook exercises. Fixed ξ and ≥ in DOCX. 154 tests passed.

| Group | Changes |
|---|---|
| **Analytic Geometry** | Selected 26 previously missing problems from 325 chapter-end exercises in the geometry skill, plus 8 multiple-choice and 8 fill-in questions from the first chapter’s Review and Test. Geometry grew from 1,199 to 1,241. Standardized choices and checked prompts and solutions against textbook subsections. |
| **Economics originals** | Replaced 160 shells with authentic statements, standard solutions, detailed explanations, key points and pitfalls from the second edition of Western Economics. Added 105 graduate entrance problems from the companion bank, taking economics from 2,883 to 2,988. |
| **Competitions** | Processed 8 scans at 200 dpi covering National College Student Mathematics Competitions 1–12, the 13th preliminary and supplementary rounds and categories A/B of rounds 15–17. After deduplication, 77 questions (29 algebra and 48 analysis) retained session and paper A/B labels. |
| **Textbooks** | Analysis chapters 1–23 reached 920 exercises including 239 from chapters 18–23 this round. Demidovich volumes 1–2 reached 943, including 772 from volume 2 this round. Added 26 algebra textbook exercises. Duplicates, missing illustrations and unrecoverable formulas were logged as skipped without guessing. |
| **Home queue** | Today’s due, completed, overdue and completion rate use each mistake’s next unchecked review node. Focus jumps to the earliest due record. Phones show the workbench before subjects. Total mistakes no longer stand in for today’s workload. |
| **Counting resources** | The shared inventory includes 11,921 built-in problems and 118 templates. Count custom and imported resources by unique ID. Home, Statistics and Settings flag duplicates without deleting them. Statistics cards show available questions and templates, due reviews and submitted mock exams. |
| **Data integrity** | Backup export records the last backup time. Settings shows backup status, data size and structural integrity. Checks cover IDs, required fields, review times and duplicate question or template IDs. API keys stay AES-GCM encrypted in IndexedDB. Neither backups nor notices contain plaintext keys. |
| **Notification categories** | All, Study reminders, Operation records and System notifications have individual counts. Lists, unread badges and Select all use actual records. Filtering changes only the display and never merges or deletes important operations. |
| **AI status** | The online AI label in Settings shows active requests, most recent success, timeout or last failure. Only the current request fails. Mistakes, local plans and manual editing remain usable. Errors exclude keys and upstream response bodies. |
| **Visual details** | Home cards distinguish Built-in from Custom and imported. Four subject links show available templates and questions. Four mobile cards form two columns without labels squeezing the totals. Filters fit widths 360–1440 without horizontal overflow. |
| **Formula size** | Increased inline fractions from MathML’s default 0.7× to 0.92× and preserved dfrac rather than reducing it to frac. Tall matrices, piecewise functions and adjacent punctuation align at the middle so text stays level. qa:formulas checks fraction size and punctuation after tall formulas. |
| **Regression checks** | qa:polish checks home queue metrics, mobile workbench order, resources in Statistics and four notification categories. Added unit tests for reviewQueueStats, libraryInventory, notification categories and AI status. All 154 regressions passed. |
| **Selected exercises** | Added 157 recoverable new problems from chapters 1–10 of Selected Advanced Algebra Exercises and Detailed Solutions, from basic to advanced comprehensive problems. Choice questions retain four options and answers. Written questions gained standard solutions and detailed explanations. Logged skipped duplicates and incomplete OCR. |
| **Export** | Fixed Greek letters and inequalities in DOCX. xi, zeta, eta, kappa and chi no longer appear as English names. Shorter commands no longer truncate geqslant/leqslant to qslant. Re-exported 7 pages in Word and WPS and checked each for leftover commands. |

<img src="assets/v2/20261121-changelog.png" alt="Bank additions and export fixes" width="820">

### 2026-11-19 · Scheduling status

**2 items · 2 groups**

After successful AI scheduling, the button shows “AI scheduled”. The restore control no longer appears while scheduling is underway. Success and failure clear the busy state before refreshing. 148 tests passed.

| Group | Changes |
|---|---|
| **Status changes** | Clear the busy state before redrawing a successful plan as “AI scheduled”. On failure end “AI is scheduling…” before showing the error. Hide Restore local scheduling during processing to prevent conflicting states. |
| **Regression checks** | Tests render both states. Completion shows “AI scheduled” and Restore without “Scheduling”. Processing shows only “Scheduling” and hides Restore. Tests enforce clearing busy before rendering on either outcome. All 148 tests and existing gates run. |

<img src="assets/v2/20261119-changelog.png" alt="Schedule status updates" width="820">

### 2026-11-18 · Memory aids and restoring the previous page

**11 items · 11 groups**

Schedule final review by chapter and section. AI can read local mistakes, practice papers and completed exams. All 574 concepts gained individual memory aids and exam guidance. Search normalizes informal LaTeX from AI and textbooks and falls back on HTML or unclosed formulas. Refresh restores the previous page. 147 tests passed.

| Group | Changes |
|---|---|
| **Layout** | The desktop workbench description stays on one line with its last phrase intact. Removed extra separators and reduced the feature bar to footer gap from 62px to 36px. Standards list 01 writing, 02 numbering, 05 required fields and 20–32 checkpoints in order. Notebook descriptions keep knowledge notes, scanning and count units together. Bank, template, mistake and overview text keeps standard solution, common pitfalls, write it yourself first and mistake records intact. Desktop template filters fit one 560px row. Mobile shows the count left and Clear right. Notebook headers retain notebook, page and note totals on one desktop or two phone lines. Statistics and the review card both use the last 30 days for the 30-day metric. Plan guidance now refers to the current subject’s own chapters and concepts instead of paper generation. |
| **Plan order** | Section groups follow textbook order from chapter one through six even when chapter four is chosen before one. Mock-paper titles follow the same sequence. At ≤560px the chapter label and selected count take one row, with All and chapter buttons below. |
| **Personal scheduling** | The AI plan reads local mistakes, the bank, templates, practice papers and submitted exams. It filters real mistakes, causes, paper question IDs and incorrect answers by selected chapter and section, prioritizing weak chapters. Personal examples are marked “From your mistake library”. Each day explains its placement. Chapters, templates and IDs are validated locally. Missing references use local examples or whole chapters. HTML, incomplete formulas and unparseable results cannot enter the plan. The 147 tests include reading records, personal examples and invalid-ID fallback. |
| **Formula details** | In the standards self-test variation, spaces after matrix row delimiters no longer become thin spaces adding a leading semicolon. Matrix rows remain intact. Words like sum, det and dim in details/summary stay plain text. The closing `</summary>` and `</details>` tags work again. qa:formulas rejects formulas or angle-bracket text inside summary and a leading semicolon in the first mtd of an mtr. All 14 surfaces passed. |
| **Spacing** | Plan title, subject, chapters, smart scheduling, phases and daily schedule share a left inset. Bordered cards clear the edges. Phone subjects use a 2×2 grid of equal-width 42px buttons. Chapters have 2 equal columns of 44px buttons that grow for wrapped titles. Paper chapter filters regained about 20px horizontal padding. At 360px notebook search has its own row above counts. qa:polish adds 360px checks for plan padding, equal widths, count alignment and paper padding. At 360px balanced wrapping avoids two- or three-character final lines. |
| **Typography** | The workbench’s final phrase no longer inherits orange 10px monospace styling. The sentence uses gray 12.5px body text. Source section symbols (§) are neutral gray. Greeting weight rose from 600 to 700. qa:polish checks colors, size, weight and concept colors. |
| **Time budget** | A 60-minute day now explicitly totals 10 minutes of recall, 40 of examples and 10 of comparison. The previous 10 + 60 exceeded the plan. The heading states the total. |
| **Memory and exam use** | All 574 concepts have individual memory aids summarizing definitions, criteria or formulas and exam advice naming the first step and final check. A removable discontinuity calls for completing or changing a function value before classification, unlike jumps or discontinuities of the second kind. Cards show two rows. qa:memory checks all 574 entries for coverage, distinct guidance, paired delimiters, HTML and replacement characters. |
| **Restoring pages** | Refresh restores the main page and final-review subpage (Review plan, Create mock paper or Take mock exam). Latest updates use one paragraph. README opens only the latest block and CHANGELOG and Releases retain one entry per date. qa:resume verifies both levels in a real browser. |
| **Search formulas** | Knowledge search normalizes AI and textbook notation. f(^{n}) becomes f^{(n)}, C(n,k) becomes \binom{n}{k}, sinx becomes \sin x, and 1/[x(1-x)] and n!/[...] become fractions. Removed literal span/br and stray class attributes. Supplementary AI text is normalized and passed through knowledgeContentIssues. HTML, unmatched $, LaTeX outside $ and replacement characters trigger a local textbook explanation with a reason in the panel instead of a failure alert. Analysis vocabulary includes discontinuities, uniform continuity and higher derivatives so discontinuity searches avoid algebra. Excerpts include the match and two entries from its section. qa:search checks local, valid AI and invalid AI results at 390/768/1440. CI runs these checks. |
| **Regression checks** | qa:final picks chapter two before one and checks chapter order and separate label and button rows at 390px. At 360/390/768/1440 qa:polish checks workbench lines, plan padding, chapter and subject widths, feature-bar spacing, standards order, statistics definitions, notebook wrapping, template counts and filter widths. qa:formulas checks initial matrix cells and summary tags. qa:memory checks 574 concepts for memory aids and exam use. All 147 regressions and CI checks passed. |

<img src="assets/v2/20261118-changelog.png" alt="Memory aids and refresh fixes" width="820">

### 2026-11-17 · Review plans and release history

**6 items · 6 groups**

Personalize with AI connects final review to the user’s selected model. Chapters, exam date and duration determine daily units showing local concepts (574 overall), textbook sections, every answer template, worked examples with exam solutions, answer patterns, explanations and pitfalls, memory aids and exam advice. Local checks replace invented chapter, concept, template and question references. Timeouts, missing settings, bad JSON and unfinished formulas preserve the local plan. Planning, creating papers and taking exams remain separate. One click restores local scheduling. Mobile bank filters leave no empty cards. Template totals fit the bar and Clear has padding. Notebook search aligns with tabs, mobile overviews use 2×2 and usernames fill their row. Chapter hints use actual counts (10 / 23 / 6 / 16). Welcome introduces AI planning. Chapters allow independent section choices restricting modules, daily tasks and AI scheduling. All 574 concepts have individual guidance. All 143 tests and four-subject, three-width qa:final, formula, terminology, bank and release checks passed. Restored the full 2026-11-15 entry. Duplicate paper editing, filter spacing, storage and bank splitting moved from 11-16 back to 11-15. Only 11-17 opens in README, with 25 older versions folded. Releases keep one entry per date. Published as v2026.11.17.

| Group | Changes |
|---|---|
| **AI scheduling** | Personalize with AI is disabled with a Settings hint until configured. The selected model receives chapters, exam date, duration and summaries of 574 concepts, templates and examples. Daily units list local concepts, textbook chapters and sections, templates, full examples with exam solutions, answer templates, detailed explanations and pitfalls, daily tasks, memory aids and exam advice. |
| **Local validation** | Check selected chapters, locally known concept names and existing template and problem IDs. Substitute local examples for missing IDs and local modules for omitted chapters. Clear or reject HTML, unclosed $ and invalid JSON. Missing models, timeouts and unreadable responses preserve the local plan with an explanation. Store AI plans in finalExam.aiPlan. Restore local scheduling undoes them. |
| **Release checks** | Plan, Create paper and Take exam remain separate. tools/qa-final-review.js checks visible AI controls, unclipped labels, sufficient height, card and daily-concept overflow across four subjects at 390/768/1440, plus formulas and terminology. Rendering modules and details on demand reduced switching across 23 Analysis chapters from about 12 seconds to under 1 second. Mobile details use minmax(0,1fr) and scroll long formulas locally. CI includes 143 regressions, AI validation, three widths, bank, formula and release checks. |
| **Layout** | Collapsed mobile filters leave no empty 344×62 card. Open fields and problems keep full width. Template totals move inside the bar, Clear gets padding and desktop chapter selectors use 340px. Notebook search aligns with tabs without the 60px indent. Four mobile actions use 2×2. Metadata drops separators that could start a line. Usernames fill the row and Save stays inside. Chapter hints use actual 10/23/6/16 counts. Welcome adds AI planning. qa:polish checks labels, padding, collapsed filters, search and dialog overflow at 390/768/1440. Tests reached 143. |
| **Restoring history** | Restored the full 2026-11-15 block (32 items / 32 groups). Moved duplicate paper editing, filter spacing, storage and bank splitting from 11-16 back to 11-15. README folds 25 versions dated 2026-11-16 or earlier. Releases retain one entry per day. Same-day notices append only new items. |
| **Section scheduling** | Choose sections independently in multiple chapters. Each expands its own chips such as §1.1 or §2.1. Switching retains selections. Removing a chapter clears only its sections. All sections lifts that chapter’s restriction. Modules, daily concepts, AI signatures and prompts exclude unselected sections. Returned points must match selected sections. qa:final checks two section groups at 390/768/1440 with only §1.1 in the first chapter and all of the second retained. All 574 concepts have individual memory aids and exam advice. |

<img src="assets/v2/20261117-changelog.png" alt="Review plan and history" width="820">

### 2026-11-16 · Consistent screens and release checks

**14 items · 14 groups**

Aligned review checkpoints, storage and API key guidance. Reviewed all 9,651 problems. Final review separates planning, paper creation and exams with chapters and examples for 574 concepts. README folds older entries and daily releases are consolidated. All 138 tests and eight viewports passed.

| Group | Changes |
|---|---|
| **Consistency** | Standards use 20–32 checkpoints through D1–D1800, removing the conflict between D1–D365 and D1800. Standards and Statistics specify IndexedDB. Settings explains AES-GCM encryption before key storage. Bank annotations match 9,651 problems. |
| **Notebook totals** | Header, tabs and sections count notebooks, handwritten pages and knowledge notes consistently. Tabs show “All content 3 items / 0 notebooks / 3 knowledge notes” with clear units. |
| **Empty overview** | With no mistakes, replace the large 0% card with “No mistakes yet” and a button to pick a bank question. Actual mastery appears once records exist. |
| **Headers and phones** | Aligned titles, descriptions, actions and cards with consistent spacing and control height. Below 430px the greeting, title and four subjects are closer. Long descriptions wrap without shrinking text. |
| **Bank sources** | Bank and overview list only actual subject sources, omitting exercise collections when absent. The 9,651 problems split 2,046 / 3,523 / 1,199 / 2,883, matching sources and filters. |
| **Formulas** | Preserved handling of matrix rows, multiline $$, less-than signs, vertical bars and set braces. Fractions, radicals and matrices get has-tall. Excerpts preserve formulas. Rendering of 9,651 questions, terminology across 104,223 fields and 14 formula surfaces reported 0 issues. |
| **Long titles** | Mistake titles can wrap anywhere, including long English strings. Mobile and tablet .main stretches to 100% to keep notebook controls, canvas and pagination in view. |
| **Final review** | Separate Review plan, Create mock paper and Take mock exam. Daily activities follow chapters and exam time. Across four skills, 574 concepts list textbook references, all chapter templates, memory aids, exam advice and complete examples with solutions, templates, explanations and pitfalls. Paper creation samples by chapter. |
| **AI security** | Resolve the AI upstream once and pin its address, block redirects and bound responses. AES-GCM protects IndexedDB keys without localStorage plaintext. Tests cover fenced JSON, Host validation, JSON Content-Type and redacted errors. |
| **Data review** | Found 0 duplicates, unique IDs and consistent answers for four-option questions. Replaced 21 geometry placeholders with conclusions, distinguished 22 repeated cross-type prompts and aligned 525 final answer notes with authoritative answers. Added qa:latex, qa:bank-consistency and baseline checks. |
| **Export** | Converted a practice DOCX to PDF locally in Word and WPS and checked 5 pages individually. Word counted 2,691 words and WPS 2,484. Standard solutions, explanations, points and pitfalls were present without residual \frac, $$, U+FFFD, bare mid or duplicated B labels. |
| **Release pipeline** | source.zip uses git archive HEAD for tracked sources. The static package contains skills.js, _headers and shards. release-check verifies SHA256SUMS per asset and fails on Pages lookup failure. CI removes old Release hydration and adds artifact git diff and qa:pages. |
| **History** | README expands only the latest block. Entries dated 2026-11-15 or earlier use details. GitHub Releases keep one entry per date without suffixes. Web, CHANGELOG and README agree on dates, titles, counts and groups. |
| **Regression checks** | Expanded to 138 tests for complete plan concepts, distinct entry points and daily examples. CI checks strict QA, bank baseline, formulas, terminology, split packages, 8 viewports, editing cards, filter bars and final review. Critical failures block release. |

### 2026-11-15 · Bank expansion and reliability

**32 items · 32 groups**

Local writes are checked with quota fallback. Pages splits the interface from the bank and versions caches by build. Improved 404 deep links, AI fallback, focus and release checks, then paper editing, filters and backup keys. Passed 112 tests and eight viewports.

| Group | Changes |
|---|---|
| **Local capacity** | Mistakes and notes moved to IndexedDB (sanke-cuotiben-store). localStorage keeps a 3MB mirror and version metadata. Browser quota less 20% replaces the 4MB character budget, retaining warnings and export. Chromium reported 10.77GB quota and 8.6GB usable. Settings shows live capacity and requests persistence. A 6MB state survived refresh. |
| **Bank shards** | Pages uses bank-index.json and four subject shards. The loader reads the index, fetches missing subjects concurrently and caches each in IndexedDB, falling back to bank.json. First visit loaded 2046/3523/1199/2883, the second needed no bank requests and one failed shard still yielded a complete bank. |
| **Exercises** | Subject skills added 192 Selected Advanced Algebra Exercises with Detailed Solutions problems (ch01–ch10, excluding duplicates and damaged OCR), 69 from the Mathematical Analysis I assignments and 1 ChatGPT math problem. GA-B/MA-TX IDs include standard solutions, pitfalls and SymPy verification records. |
| **Full review** | All 9651 passed strict QA with 0 normalized duplicates, unique IDs, matching categories and types, and exactly four choices with matching answer letters for objective items. Fixed 9 missing correct fields, 3 broken escapes and split math delimiters. |
| **Export review** | Exported final practice DOCX to PDF locally in Word and WPS and inspected 5 pages (Word 2691 characters, WPS 2484). Tests cover \mid appearing as mid, repeated B labels and blank lines after the solution heading. |
| **Release checks** | verify:release and daily release-check compare clean tree, HEAD, origin/main, daily tag, Release assets, Pages commit and live BUILD_ID. The ten steps in docs/RELEASE.md prevent unpushed changes or tags. |
| **Paper editor** | My Papers uses CSS Grid for title, duration, count and actions. On phones the title spans a row, duration and count share another, and six auto-fit buttons grow with text. CI qa:paper checks title and button clipping, label gaps up to 40px and header height at 18 widths (320–1440) in a browser. Removed duplicate implementations in 58/60. |
| **Filter spacing** | Inline desktop filters with only whitespace crowded a 1097px laptop. Grid wraps into four columns from 1301px and 2–3 below. Mobile keeps two collapsible columns with inset Clear and count. CI runs qa:filters with qa:paper at 22 widths (320–1920) checking ≥8px gaps, overlap, overflow and clipping. |
| **Card padding** | Settings cards increased the 1px left inset to 18px (16/14px mobile) with 10px between sections and aligned headings and rows. |
| **Final review spacing** | Plan and material rows, My Papers instructions, exam entry and last exam cards use 20px horizontal padding to protect long titles and buttons. |
| **Review names** | Daily plans replace IDs such as FX-AI-mvz8... and GA-B0001 with titles truncated after 14 characters. Empty titles use Bank question or Mistake. Longer plans allow two lines. |
| **Material numbers** | Left-side 01/02 numbers replace wrapping raw IDs. Two-line titles have tooltips. Type and Remove remain right aligned. |
| **AI labels** | Generate and start uses aiConfigReady() to show chapter generation with AI configured or API setup required, matching Settings. |
| **Example IDs** | Standards replaced nonexistent GA-001 with actual algebra GA-B0001 and analysis MA-0001 formats. |
| **Regressions** | The 112 tests cover finalPlanLabel, material numbering, dynamic AI labels, examples, silent writes, bundle size, cache headers, deep links, backup keys, ID lookup, review confirmation, capacity, sync retry, DOCX choice parsing and paper editing layout. Screenshots at 1440/390/820 confirmed padding and unclipped buttons and titles in settings, review and editing. |
| **Write verification** | Read back localStorage.setItem immediately. Silent failure or full quota switches to memory with a warning and Export backup on the error card, preventing false save confirmations. |
| **Bundle split** | Pages home fell from 15.2MB to 3.0MB. The 9651 questions load separately from data/bank.json (12.8MB). The offline single file in dist shares the build ID. |
| **Index cache** | First bank visit caches four subjects in IndexedDB, renewed on build change. Network failures try the previous cache before reporting failure. Mistakes and notes remain usable. |
| **Deep links** | 404 uses /?spa_redirect=… and restores the hash even with sessionStorage cleared. Only unknown routes return home. |
| **Cache scope** | Removed forced Cache-Control meta. Service Worker names use build IDs and registration uses ?v=. Only non-Range 200 responses qualify, excluding /api and the worker. |
| **AI and focus** | Non-JSON AI status means unconfigured with an explanation. Filter redraw restores control focus. Closing a dialog with focus on body returns it to the page title. |
| **Release gate** | CI runs build:pages before release and browser qa:pages checks split loading, repeat IndexedDB hits and deep links. Home above 4MB or reduction below 25% blocks release. Regressions reached 98. |
| **Cloudflare caching** | Added Pages _headers and migration notes for immediate HTML validation, 1 hour of bank caching plus stale-while-revalidate and security headers. GitHub Pages still served the site. |
| **History consolidation** | README expands only the newest block and folds 23 versions through 2026-11-14 into details. GitHub Releases uses one daily tag like v2026.11.15 / v2026.11.14 without suffixes. Site, CHANGELOG, README and Release share summaries. |
| **Notification deduplication** | Same-day edits append only new entries and summaries. Startup merges older duplicates by date. History and notification headings show date and title. |
| **Backup keys** | backupSafeState / backupSafeLibraries remove only state.sync.token and top-level AI credentials. Preserving blocks[].key, attachment keys and prefs.apiNoticeDismissed restores solutions, choice formatting and review blocks on import. |
| **ID lookup** | All #entry- / #bank- / #tpl- lookups use document.getElementById so spaces, parentheses and periods avoid DOMException during post-save navigation, scrolling and highlighting. |
| **Review confirmation** | Before undoing a check-in, toggleReview counts completed later nodes. Cascading removal requires confirmation showing the count. With none, undo remains immediate. |
| **Storage limits** | Only fallback without IndexedDB keeps the 4MB character budget. Browser quota applies otherwise. Overflow offers export/retry and registers beforeunload. noteImageFits checks each note image, PDF page, scan, cover and answer image and reports rejected files. |
| **Sync retries** | pushSync allows three attempts (800ms/1600ms backoff) for network and 5xx errors only. 409/401/413 and other 4xx immediately explain failure. 413 advises removing note images. PUT /api/state increased from 6MB to 8MB. |
| **Paper export** | Extracted finalPaperDocxDocumentXml. Four choices use key．text and Reference answers and explanations includes standard solutions, analysis, key steps and pitfalls. Word and WPS both opened debug/test-paper.docx in 2 pages. |
| **Bank corrections** | For 21 geometry answers repeating the question, an interim proof reference preceded specific conclusions in the next block. Replaced 10 placeholders. Missing/null options became [] across all subjects. Changed 30 empty ^{} to ^{\prime} and rewrote 27 duplicate distractor sets. QA checks option arrays and empty superscripts. |

### 2026-11-14 · Resilience fixes and release

**25 items · 25 groups**

Memory fallback and corrupt backups protect failed writes. Restored deep links via 404, limited Service Worker caching to complete responses and improved errors, focus, touch controls, warm white styling, empty states and statistical insights. Passed 86 tests and eight viewports.

| Group | Changes |
|---|---|
| **Storage fallback** | When local writes fail or quota runs out, changes stay in memory with an export warning. Successful writes automatically restore localStorage. |
| **Corrupt backup** | At startup invalid JSON is copied verbatim to key-corrupted-backup without touching original storage. Export is advised before restore or reset. |
| **Deep links** | For extensionless paths like /gaodai and /shufen/bank the 404 page restores the corresponding #/ route. |
| **Cache scope** | Service Worker v2 caches only non-Range 200 responses, skipping /api and itself. The last successful page remains available offline. |
| **Errors and focus** | A global card catches errors and unhandled Promises, explains data retention and offers refresh. Hash navigation focuses the title for screen readers. Escape closes concept search and refocuses its input. aria-hidden follows visibility. Primary mobile targets retain 44px height. |
| **Interface** | Refined Warm Academic with warm white canvas, white panels, fine dividers and brick accents. Standardized typography and heights for titles, text, metadata, buttons and inputs. Updated home, empty mistakes, standards introduction, bank scope, finals and statistical conclusions. Dark mode shares the token system. |
| **Mobile header** | Phone and tablet headers shrank to about 146px from 247px. Brand, search, settings and notifications share a row above separate subject and main tabs. Home metrics use 2×2 and subject links moved up. |
| **Primary actions** | Restored wrapping mobile actions. Buttons, tabs and close controls use 40–44px targets. Long labels and titles wrap. |
| **Bank browsing** | Mobile Filters initially shows source and count, expanding chapters, types, formats, templates and difficulty. Bank and overview describe actual sources, omitting absent collections. Full desktop filters remain. The first question moved from 787px to about 544px. |
| **Results** | Exam results default to expanded questions with individual collapse. All, mistakes and unanswered filters let readers review selectively instead of scanning 27 items. |
| **Mobile tables** | Standards and statistics use stacked cards retaining field names, content and positions. Data tables carry column labels. Desktop retains tables. |
| **Home desk** | Recent records use minmax(0,1fr) and ellipsis within the column. Phones show all progress, recent records and activity in one column. Desktop uses three columns and tablets two with full-width activity, avoiding overlap. |
| **Desk organization** | STUDY DESK below the greeting groups statistics, progress, recent records and activity. Subject links keep numbers and colors. Empty data shows no simulated progress. |
| **Standards layout** | Four highlights precede blocks 01/02/03 for field rules, examples and maintenance with right-side navigation. Three-column tables become labeled vertical cards on phones. |
| **Finals entry** | FINAL WORKFLOW separates paper creation and exam taking into stage cards. Bank exams take priority over AI generation. Narrow screens use one column. |
| **Bank scope** | Filters show current scope, conditions and matches. Collapsed mobile filters avoid repeated counts while expansion restores all controls. |
| **Statistical insights** | Five panels explain busiest day, totals and leading subject, top error cause, most frequent chapter and recent average and best scores. Empty panels remain explicit. |
| **AI access** | A sticky submit row and scrollable smart entry dialog keep Generate and save visible on desktop and accessible on narrow screens. |
| **Sync corruption** | Corrupt server files produce GET /api/state 500 STATE_CORRUPTED and write 409. Health reports stateCorrupted and backup path. The client stops replacing local data and reports the preserved original. Startup logs omit empty or repeated passwords. |
| **Home fold** | Reduced greeting and desk gaps (34→22 / 34→24). Subject card 4 ends around 978px at 1440×1000 with room below. Mobile retains one column and normal text size. |
| **Empty state** | Three starting actions offer a bank question, manual addition or smart entry. Empty filters suggest changing or clearing conditions without sample data. |
| **Documentation** | README, CHANGELOG, site and GitHub Release agree on 25 items / 25 groups, 86 regressions and 8 viewports. The version badge points to the final build. Nine badges have distinct colors. History stays in details. |
| **Release status** | Source, site history, README, CHANGELOG and GitHub Release shipped together with matching live and repository build IDs. Removed candidate and pending labels for this release. |
| **Test gate** | Fixed Windows node --test hanging by marking temporary directories commonjs, checking exit code before stopChild awaits exit and wrapping SSRF shutdown callbacks in Promises. All 86 tests exited 0 in about 3 seconds. |
| **Touch sizes** | Through 1112px, brand and subject controls use 42px and 42px, search, settings and pagination 40px, 40px and 40px. Phone and tablet targets including landscape reach 40px minimum. Desktop is unchanged. |

<img src="assets/v2/20261114-changelog.png" alt="Site update history" width="820">

### 2026-11-13 · Warm Academic across the site

**22 items · 22 groups**

Warm Academic unifies warm paper, white panels, fine borders and soft shadows with shared tokens and a hierarchy for headings, text, buttons, fields, cards and dialogs. Added a study desk, streak and 7-day activity, an exam answer sheet and gray-green AI off-peak bars matching the reference. Refined formulas, baselines on three screen sizes, mobile header, sources, IDs and folded history. Subject totals were 1559 / 3522 / 1199 / 2883 = 9163. New statistics draw 14-day activity, comparisons, causes and chapters from local mistakes, reviews and exams with explicit empty states. Passed 76 regressions, strict QA, site consistency, math, six browser viewports and performance checks. Restored LaTeX in economics exercises and textbook problems with data checks. README folds earlier history and matches this block of 22 items / 22 groups.

| Group | Changes |
|---|---|
| **Design system** | Warm Academic uses shared tokens for paper, panels, borders and shadows. Subject colors identify subjects and charts only. Fixed levels for titles, text, hints, buttons, inputs, cards and dialogs. Dark mode avoids pure black. |
| **Study desk** | Below the greeting, see total mistakes, due, mastered, completion, suggestions, subject progress, recent records, streak, 7-day reviews and smart AI entry without changing pages. |
| **Answer sheet** | Tap any of 27 numbers with 34px targets to scroll smoothly to the question. Answered numbers stand out. Time, answered count and Submit stay above. |
| **Off-peak colors** | AI staging and pricing bars use reference gray-green (#B7C1AF) across legend, track and all-day off-peak state. Peak remains brick red. |
| **Inline fractions** | Convert forced display fractions to regular fractions before inline rendering, preserving block size. Concept search dy/dx formerly occupied 21.7px in a 49.1px paragraph and now follows the text baseline. |
| **Punctuation** | A nonbreaking math-tail joins Chinese commas, periods and colons to the preceding formula. Long formulas wrap together with punctuation. |
| **Hanging choices** | md-option flex fixes the A/B label width and gives remaining space to text. In exams exam-opt-text uses flex:1 and min-width:0 for wrapping formulas and prompts beside labels. |
| **Inline boxes** | Final styles.css rules keep .math-inline-scroll inline except .is-wide scrollable inline-block. MathML mrow/mstyle stay inline math at 1em without obsolete block overrides. |
| **Baselines** | Inspected bank, mistakes, exams and concept search at 390 / 820 / 1440. Choices, previews, solutions and formulas align. text-wrap:pretty reduces dangling punctuation and short lines. |
| **Math language** | Scanned question / answer / standardSolution / detailedAnalysis / options across four subjects. No raw LaTeX remained outside math. Chapter and section names use plain Unicode without visible $...$. |
| **Economics formulas** | Restored flattened x0.5, x1 and x2 notation in collections and textbook exercises including WE-9116 utility, four fractions and solution, WE-9117 min utility and substitution ratio and 13 more sets of questions, choices or solutions. Removed missing figure references and hung A labels. |
| **Statistics** | Six indicators cover total mistakes, mastered and due, bank size, templates, 30-day reviews and submitted exams. Charts show 14-day activity, subject comparison, causes, chapters and recent results, all from local mistakes, check-ins and exams. |
| **Empty statistics** | Activity, chapter and exam panels give guidance and next actions without blank bars. Actual 0 values remain visible without invented progress. |
| **Regression checks** | Added real statistics, empty-state and view integration assertions among 76 tests. Consistency and builds require strict QA, math, six browser viewports and performance checks again after formula, choice or statistics changes. |
| **Hierarchy** | Standardized headings, body text, hints, controls and card spacing. Finals entries share width. Settings groups theme, language, AI and sync. Phone and tablet chapter indexes stack vertically. Dark tokens for canvas, panels, text and borders prevent low contrast. |
| **Mobile header** | Hid duplicate subtitles, theme and language icons on phones and tablets. Search has its own row. Footer tools and text separate. Notebook removes duplicate search. Tablet home content centers vertically without a screen of space before the footer. |
| **Source filter** | Only populated sources appear. Algebra, analysis and geometry omit collections with 0 questions. Switching to a subject with 0 matching entries resets to All. Home and overview distinguish exam-style, textbook and collection sources. |
| **ID standards** | Mistakes use A / M / G / E and bank and template IDs use GA / MA / GE / WE. Updated examples and qualified the rule on increasing IDs. |
| **Folded history** | Latest 8 groups open automatically. Settings describes expanded recent updates above folded history and drops the former 6-group rule. |
| **Sync wording** | LOCAL FIRST and server settings explain local storage by default, backup export/import or sync by starting server.js locally and connecting. |
| **Repository alignment** | README mirrors the latest site block and folds 19 versions through 2026-11-10. Corrected 109/115 question counts, 30/57 entry counts, three undefined summaries and seven historical group counts. |
| **Release consolidation** | GitHub Releases keeps one record per content date without duplicate tags or split releases. README, CHANGELOG, site and Release share a summary. |

<img src="assets/v2/20261113-changelog.png" alt="Site update history" width="820">

### 2026-11-12 · Site audit and quality gates

**13 items · 13 groups**

Fixed the lingering import dialog, static 404/MIME behavior, API authentication, SSRF and body limits. Added CI checks for build consistency, skill bytes, six viewports, backup round trips and performance. Passed 71 tests.

| Group | Changes |
|---|---|
| **Static service** | Missing resources return 404.html with status 404 instead of home for JS/CSS/images. Added webmanifest, txt, xml and json MIME types and nosniff, no-referrer, DENY and permissions policy headers to static and JSON responses. |
| **API security** | All /api paths including health require authentication. Non-loopback binding generates a password when NOTEBOOK_TOKEN is absent. DNS and private address checks reject localhost, internal networks and cloud metadata for AI providers. Bodies above 6MB / 26MB receive 413 and disconnect. |
| **Cache isolation** | Service Worker skips /api to exclude private state and AI responses from Cache Storage. Offline caching retains only static pages and public assets. |
| **Data protection** | After Confirm import completes a merge, both conflict and import dialogs close to expose settings. Counts never decrease and existing data survives. |
| **Backup round trip** | Automated browser flow added a bank mistake, saved in the editor, exported gzip in Settings, decompressed and checked app / version / entries, reimported and confirmed counts and closed dialogs. |
| **Build consistency** | Require matching build IDs across root, dist and dist-pages, identical bytes in root and dist-pages, static assets matching src/static and exported HTML matching the build. Any difference fails. |
| **Skill consistency** | Regenerate skills.json and gzip from skills/, compare bytes with packaged files and check all four SKILL.md and chapter files exist and contain data. |
| **Browser interaction** | Tests click home subjects, sources, chapters, sections, exam chapter select all/clear, new notes, settings and updates at 390×844, 360×800, 430×932, 834×1112, 1112×834 and 1440×1000. |
| **Performance** | Recorded FCP 528ms, DOMContentLoaded 605ms, load 610ms, bank switch 583ms and JS heap 27MB. CI enforces scripted limits. |
| **CI gates** | GitHub Actions runs regressions, installs Chromium, builds and checks release consistency, skills, six browser viewports, math and performance in sequence. Required failures prevent release. |
| **Data verification** | Audit confirmed 1559 / 3522 / 1199 / 2883 = 9163. The difference from 8940 came from 223 economics exercises added on 11-12, without losing 115 problems. GA-B0868 includes U\subset V. GA-B0157 gives matrix A and vector b and asks for x1. |
| **Security regression** | Server tests cover missing files 404, manifest MIME, non-loopback without password 401, private AI address 400 without upstream request and continued health after 7MB body rejection with 413. |
| **Regression prevention** | Reached 71 tests. Consistency now checks server security and SW caching. npm run check includes build and skill checks. Repeat all gates after code, bank, skill or build configuration changes. |

<img src="assets/v2/20261112-changelog.png" alt="Site update history" width="820">

### 2026-11-11 · Bank expansion and section filters

**24 items · 24 groups**

Added 343 sections across 55 chapters in four subjects. Bank, templates, exams and finals select chapters before sections. Added 115 verifiable questions (economics 100, algebra 12, analysis 3) for 8940 total. Passed 66 tests.

| Group | Changes |
|---|---|
| **Streaming** | AI streams by default with OpenAI choices[0].delta.content and Anthropic content block delta. The first byte triggers a callback and chunks accumulate. Ordinary JSON still works. Empty streams report an empty response. |
| **Field progress** | Smart entry tracks 21 JSON fields in arrival order and estimates the last by received characters over 8–88%. Example “Received 5 / 21 fields · 27%”. Parsing, writing and completion show 90%, 96%, 100%. |
| **Question count** | Streaming questions arrays count completed questions and estimate the current one by characters over 5–87%, showing X / N received. Batch end, merge/deduplication and paper validation reach 92%, 96%, 100%. |
| **Grading count** | AI grading follows per-question objects from 70% to 97% before results. Waiting for the first batch stays within actual stages at 5–70%, avoiding premature completion or a fixed percentage after response. |
| **OCR characters** | Canvas pixels estimate expected characters per page. Actual streamed counts drive 8% to 94% with X recognized. The documented nonstreaming server path stays at 8% until response. |
| **Organization** | Auto-organize, AI concept search and autocomplete share streaming. First byte shows 8%, title, body, book chapter and tags advance to 85%, return to 90% and completed write to 100%. |
| **Unified percentage** | Fill, label and aria-valuenow use one rounded integer, eliminating 11.8% versus 12%. Clamp decreases and explicitly finish at 100%. |
| **Regressions** | Stream fields, arrays, common percent, monotonicity, cancellation and empty responses bring coverage to 66 tests. At 390 / 820 / 1440 the sequence 6% → 12% → 27% → 39% matched width, text and aria without overflow or script errors. |
| **Math baseline** | MathML uses inline math with text line height and baseline. Matrices, fractions and scripts no longer strand punctuation. Only wide formulas scroll. |
| **Escaped dollars** | Restore paired escaped dollar delimiters, clean accidental dollars inside cases and pmatrix and keep actual currency literal, avoiding stray $ and raw LaTeX. |
| **Bank backslashes** | Restored commands in algebra chapter six GA-B0868 / GA-B0869 / GA-B0870 (U\subset V, v\in V, V=\mathbb{R}^2). Bank, exams and mistakes no longer show raw Usubset or mathbb. |
| **English terms** | The bare formula scanner ignores terms like one-sided derivative in concept explanations, preserving hyphens and upright letters. |
| **Data gate** | QA and builds detect missing backslashes. The 66 tests continue checking English phrases, delimiters, widths and baselines. |
| **Matrix wording** | Named matrices in 599 prompts. “Let $...$” now reads “Let $A=...$” and coefficients identify matrix A. Requests for rank, eigenvalues, determinant or remainder follow a comma with an explicit verb. QA and builds reject unnamed matrices or broken sentence transitions. |
| **Collection indexes** | advanced-algebra adds chapter, section and method maps for Selected Advanced Algebra Exercises with Detailed Solutions. mathematical-analysis indexes Demidovich’s 6 volumes and 1,401 pages by location and type. Both scanned sources use OCR only for locating material and claim no complete transcription. |
| **Exercise entries** | Added 115 verifiable questions including algebra GA-TX048/049/050 and GA-9001–GA-9009 determinants, analysis MA-TX070/071/072 and economics WE-9001–WE-9100 companion single-choice items. Total 8940 (1559 / 3522 / 1199 / 2660) with 590 textbook exercises. Fields, solution openings, four distinct choices and categories passed strict QA. |
| **Section directory** | Textbook contents yield algebra 10 chapters and 72 sections, analysis 23 and 81, geometry 6 and 44, economics 16 and 146, totaling 55 chapters and 343 sections. Each chapter keeps Mixed and other. Removed stars and backticks from names. |
| **Linked filters** | Bank, template, exam dialog and finals show only populated sections after selecting a chapter. Changing chapter resets section, counts and empty states across phone, tablet and desktop without overflow. |
| **Bank additions** | Cleaned 100 economics single-choice items (WE-9001–WE-9100 across 16 chapters with original answers and analysis). Verified 9 open algebra problems from chapter two determinant solutions (GA-9001–GA-9009 including Cramer’s rule, interpolation and Vandermonde determinants) with standard prompts, solutions, concepts and pitfalls. |
| **Quota floors** | Strict QA, build, consistency and Python audits replaced exact totals, exactly 10 per bucket and 15 per chapter category with minima. Totals, subjects, 10 per bucket and ten question types remain protected as the bank grows. |
| **Repository layout** | README moved Source, build and open source between Technical notes and Feedback. Counts changed to 590 textbook items and 8940 total. Source and SHA256SUMS link to v2026.11.11. Home and UI screenshots use 20261111. Regression count is 66. |
| **Touch sizes** | Finals and notebook navigation targets reach 34px desktop, 38px tablet and 40px phone. Subject standards/examples use 34 / 40px, as do dialog and notification close controls at 34 / 40px. |
| **Supporting text** | LOCAL FIRST tags, template chapter numbers and counts and standards D1/3/7/15/30 labels use 10px. MathML controls its own scripts. |
| **History audit** | Checked 20 dates against build days. Kept one 11-11 block and preserved counts through 11-10 as recorded. GitHub Releases retains one entry per date. |

<img src="assets/v2/20261111-changelog.png" alt="Site update history" width="820">

### 2026-11-10 · Interface rollback and device refinements

**22 items · 22 groups**

Restored 2ea474da colors and layout with cream paper, brick accents, serif greeting and card shadows. Retained real progress for smart entry, AI questions and grading, note transfers and OCR. Refined touch and text on three device sizes. Passed 57 tests.

| Group | Changes |
|---|---|
| **Standards tables** | The math scanner mistook pipes and 2–4 for formulas, pushing entry information into Requirements and leaving Location empty. Markdown now handles whole rows with three aligned columns and inline cell math. |
| **Mobile bar** | On phones and tablets brand, search, subjects, tabs, finals and notebook scroll away so the 150–234px header clears questions. Desktop keeps sticky navigation. |
| **Notification highlights** | Changed 3 items to 3 highlights to distinguish 28 items / 28 groups. Signatures include notifyItems. Same-day changes notify only changed groups. Snapshots save after delivery to prevent repeats on reload. |
| **Finals** | Date, duration and material counts appear only in settings and materials. Empty materials omit duplicate mistake and bank pickers. Missing dates leave no stray dash. |
| **Settings** | Current subject size distinguishes subject counts from site totals. Removed the misleading v1 label. First use welcomes readers to the four-subject notebook. |
| **Touch and readability** | Mobile header and footer icons use 40×40px, tablets and desktop 36px. Clear, final subjects, subject links and template copy reach 34–40px. Secondary actions use 34px instead of 25–32px. Subtitle, footer labels and status use 10.5–11px. |
| **Bank cards** | Omit duplicate objective, fill-in or open-response badges when titles already specify type. Retain badges otherwise without changing types or filters. |
| **History corrections** | Removed a damaged backspace from 11-02, corrected geometry to 900 and 2751 to 2750. The historical breakdown reads 8352 = 1500 + 3450 + 900 + 2400. Removed the conflicting 11-08 README claim about showing 30 of 57 items and dropping accessibility. Combined source layout, languages/toolchain and build/open source sections, removing repeated licensing, build and local instructions. |
| **Release consolidation** | One GitHub Release per date with date-only tags 11-09 v2026.11.09, 11-08 v2026.11.08 and 10-25 v2026.10.25. Removed suffixed releases and tags such as -2 through -10. |
| **Regressions** | Added table pipe, notification signature, palette, greeting, duplicate finals summary, mobile bar and responsive tests alongside strict QA, consistency and 390 / 820 / 1440 checks. |
| **Palette rollback** | Restored 2026.11.10-2ea474da cream paper, brick accents, shadows and decoration. Removed cool paper, forest accents, sans-serif headings and shadow suppression. |
| **Greeting** | Home greets the configured name with eight hourly periods from predawn through morning, noon, afternoon, dusk, evening and late night. |
| **Welcome** | Restored warm dialog, circular seal, service cards, explanatory copy and Browse / Settings actions, removing cool styling and English labels. |
| **Icons** | Brand, footer, notification bell, close controls, accents and status colors returned to the warm 2ea system without cool outlines or green selection. |
| **Device review** | At 390 / 820 / 1440 checked greeting, welcome, mistakes, bank, templates, standards, notes, finals and updates. Warm styling, progress and layout worked without overflow or script errors. |
| **Late night** | From 23:00–05:00 the subject prompt asks where to continue tomorrow. Daytime asks where to start, aligning night advice with rest. |
| **Type scale** | Across devices brand subtitle uses 10.5px, home tips and counts, filter counts and subject labels 11px, notification badges 10px and notebook section labels 10px. Removed tiny 8.5–9.5px text. |
| **Finals guidance** | Empty materials direct users to the top of the page instead of upper right to match mobile. |
| **Real progress** | Smart mistake entry, AI generation and grading, note transfers and scan OCR use completed / total when known and activity otherwise, removing simulated 33% and 67% stages. |
| **Live waiting** | From request start update every 250 milliseconds to tenths (e.g. 5.2 seconds). A pulsing dot and callback-driven stages keep feedback current. Same-day follow-up headings use local time instead of UTC. |
| **Per-question progress** | Generation accumulates returned batches, showing e.g. 6 / 27 before requesting more. After model response, grading checks each item and yields rendering frames, updating stages and progress before opening results. |
| **Progress gates** | Tests reject fixed percentages, require 0.1-second precision, explicit completion and disappearing overlays after cancellation. Checks at 390 / 820 / 1440 confirm no overflow or blocked cancel control. Total 57 tests. |

<img src="assets/v2/20261110-changelog.png" alt="Site update history" width="820">

### 2026-11-09 · Long tasks, formulas and repository languages

**28 items · 28 groups**

Extended notifications, exams, tasks and filters with math and number layout fixes. Marked the generated 15MB file linguist-generated so language statistics reflect source. Added runnable Python audit and packaging, Shell checks, Makefile and language gates. This block has 28 items / 28 groups. Passed 51 tests, strict QA, consistency and three screen sizes.

| Group | Changes |
|---|---|
| **Mark all read** | Replaced Clear all with Mark all read. Notifications remain stored. With none unread the disabled action reports this. |
| **Badge position** | On phone, tablet and desktop the notification button anchors the red count to the bell’s upper right instead of the page corner. |
| **Update layout** | Expanded updates show date/title, summary and numbered group cards with names and text. Lists preview summaries or first entries. Titles bypass math rendering and retain spaces around ·. |
| **Exam rules** | Choosing standard bank chapters opens Questions ready. Rules appear once on Start exam and require acceptance. |
| **Rules wording** | Standard exams use local answer keys for grading. Handwriting is unsupported and may conservatively score 0. Results retain solutions and key points. |
| **Task progress** | Shared bottom-right card shows title, elapsed seconds, stages, actual progress and counts. Completion, failure and cancellation change controls and status. Unknown totals use activity only. |
| **Smart entry** | Mistakes advance through 4 stages from organization through AI request and writing to completion. Stage N / 4 and elapsed time replace generic loading. |
| **Generation and grading** | Generation shows generated / total. Grading has 4 stages covering reading, AI grading, individual checks and results with stage N / 4 and current details. |
| **Notebook transfer** | PDF import, batch export and scan saving count pages. File import counts files. Show completed / total when available and activity otherwise. |
| **Scan OCR** | Current-page recognition shows image preparation, recognition and writing with elapsed seconds and character count. Supports cancellation and retains errors. Progress stays above the scan dialog. |
| **Translation and completion** | AI translation, concept search and autocomplete share stages, completed / total, elapsed time and proper completion, failure and cancellation. |
| **Cancellation and tests** | Cancel aborts the request. Errors keep details and Close. Progress wiring, known and unknown totals, cancellation, dialogs and three layouts bring tests to 51. |
| **Inline math** | Short single-line $$...$$ returns inline. Only matrices, cases, multiline derivations and very long expressions occupy blocks. |
| **Lists and points** | The scanner preserves Markdown markers such as -, * and 1. in solution points and pitfalls. Lists keep individual lines with short math on the text baseline. |
| **Prompt rules** | Smart entry and AI generation require full sentences in points / pitfalls and default inline math, avoiding isolated symbols and partial equations. Existing content stays untouched. |
| **Device checks** | Mistakes, bank and exams at 390 / 820 / 1440 showed inline math without overflow or errors. List, short math, matrix and long formula tests bring the total to 51. |
| **Whitespace** | Preserved spaces around ordinary text, between languages, numbers and Chinese and around slashes in summaries, updates and solutions, including Markdown lists and 19 items / 19 groups. |
| **Clear filters** | Mistake, bank and template toolbars reset chapter, type, format, template, difficulty, date, stars, order and source. Disable when inactive. Display and announce counts. |
| **Bank sources** | All, exam-style and textbook sources combine with chapters and types with matching counts. Older saved filters default to All. Template and concept links clear stale sources. |
| **Filter tests** | Reset, source, template chapter and migration tests bring the total to 51. At 390 / 820 / 1440 all three toolbars fit with correct disabled states and no script errors. |
| **Headings** | Insert missing spaces after ## and ### before rendering so knowledge sections split correctly and headings, contents and text agree. |
| **Chinese bold** | Recognize closing bold markers before Chinese text and punctuation, including the Usage 1 example, without changing ** inside math. |
| **Long formulas** | Preserve inline formulas in long proofs previously mistaken for broken dollar delimiters. Keep opening parentheses, λ, attached periods and horizontal scrolling. |
| **Bank choices** | Corrected invalid line breaks appearing as backslash-y in option A of GA-B0328 and GA-B0388 to two-row cases matching the other choices. Answer remains D. |
| **Repeated sentences** | Removed 60 repeated final sentences and added QA/build checks for illegal triple-backslash commands, repetition, unspaced headings and Chinese bold. Passed 42 Markdown regressions and all 51 tests. |
| **Repository languages** | Marked generated 15MB index.html linguist-generated. GitHub Languages now counts the 32KB template, JS, CSS, Python, Shell and Makefile instead of showing only HTML / JavaScript / CSS. |
| **Toolchain** | Python bank audit and release packaging, Shell checks and Makefile run independently of the author’s directories via python tools/audit_bank.py --strict-difficulty, python tools/package-source.py --all, bash tools/check.sh and make check. |
| **Language gate** | npm run check and CI verify HTML, CSS, JavaScript, Python, Shell and Makefile sources, at least 12KB of Python and correct generated-file marking to prevent HTML-only statistics. |

<img src="assets/v2/20261109e-changelog.png" alt="Site update history" width="820">

### 2026-11-08 · Math, exam page and progress

**57 items · 57 groups**

The 11-8 release added 3 AI progress improvements to the original 54 changes. Smart entry, generation and grading show actual stages and elapsed time. Generation counts questions and cancellation aborts without opening rules. Canceled grading falls back to answer keys. Passed 40 tests, strict QA and consistency for 57 items / 57 groups.

| Group | Changes |
|---|---|
| **Real progress** | Smart mistake entry, AI generation and grading share progress. Generation counts returned questions against the total. Entry and grading show actual stages and elapsed time. Unknown totals show step N / M without percentages. |
| **Cancellation and errors** | Canceling generation aborts the network request and late results cannot open rules. Canceled AI grading uses answer keys. Empty objects and missing fields no longer cause null errors. |
| **Progress checks** | Component, three workflow connections, cancellation and empty grading tests bring coverage to 40 with strict QA and consistency. Release source omits debug hooks. |
| **Home toolbar** | Mobile and tablet history, language, settings and notifications return to wrapping inline footer buttons, clearing the finals card and subtitle while retaining 36px targets and keyboard focus. |
| **Merged history** | Combined three 2026-11-08 blocks into 57 items covering read status, interface and audit fixes. Kept valid groups including accessibility. Removed duplicate groups and interim counts (28/30 tests, 203/287 files). Build dates no longer replace historical dates. |
| **Date checks** | Removed forced build-day dating for the first block. QA checks one block per date, no future dates and per-block README/CHANGELOG counts. Split or future entries block builds. |
| **Badges** | Nine README badges use distinct orange, red, green, blue, amber, purple, magenta, cyan and slate blue. RELEASE links to the tag and VERSION to the build. |
| **Route checks** | At 390 / 820 / 1440 checked home, overview, mistakes, templates, bank, standards, notes, finals and history. Toolbar cleared content. No overflow or errors. Long math scrolls locally. |
| **Release files** | Rebuilt dist, dist-pages, 四科错题本.html, static site zip, source.zip and SHA256SUMS. History screenshot uses 20261108e with README and Release pointing to the same build. |
| **Documentation** | README, CHANGELOG and GitHub Releases use one history with all 57 items / 57 groups expanded and earlier blocks preserved. Checked repository counts, links and screenshots against the live build. |
| **Test baseline** | Added progress and cancellation tests for known/unknown totals, three workflows, generation abort and empty grading. The 40 tests complement strict QA and consistency. |
| **Rendering allowlist** | Fixed lost Markdown text and escaped tags misread as formulas. Preserve inline bold, italics and literal angle brackets. Unwrap unknown tags while keeping text. Remove whole script and iframe trees. Added tests. |
| **Tables** | Bank, mistakes and notes render Markdown rows as tables instead of $...$ while preserving inline cell math. |
| **Accessibility** | Subject tabs add role="tablist" and aria-label. Brand and home labels match visible text. --faint now meets contrast with #5f665c light and #9aa091 dark. |
| **PDF retry** | Failed library Promises leave the cache, allowing retry after a network failure without reload. |
| **LAN password** | Without NOTEBOOK_TOKEN, node server.js --lan generates and prints a random password and fails closed. Missing passwords return 401. |
| **Credential isolation** | Local service ignores ~/.dsh credentials unless ALLOW_DSH_CREDENTIAL_REUSE=1 is explicitly set. |
| **Print banner** | Omitted LOCAL FIRST from print and corrected startup logs from three to four subjects. |
| **Smaller backups** | Default v4 backups include user mistakes, custom templates/questions, notes and settings. Excluding 8825 built-in questions and 118 templates prevents import from reverting bundled content. |
| **Bundled skills** | Four subject skills load from repository skills/ first. Clean clones build without SKILLS_ROOT or the author’s home directory. |
| **Offline cache** | A service worker caches the first successful page for offline reload and retains network-first static hosting. |
| **Static assets** | Added robots.txt, sitemap.xml, manifest.webmanifest, favicon.svg, 404.html and canonical/og/twitter metadata. Build and release copy these files. |
| **Unknown routes** | Invalid #/ links report a missing page and correct the address to home or current subject overview. |
| **Template counts** | Home and overview include custom templates like the library. Economics drops the fixed count of 16. |
| **Key notice** | Settings states API keys stay in localStorage, are excluded from exports and require re-entry on other devices. |
| **Languages** | README replaced the claim of 10 built-in languages with built-in Simplified Chinese, partial Traditional Chinese and 8 generated via configured AI. Badge reads Chinese + AI. |
| **QA scripts** | Three scripts use dynamic ports, temporary servers, automatic welcome dismissal and isolated seeds. Read i18n keys from source. Formula checks no longer require Python. |
| **Headers** | Home, overview, mistakes, bank, templates, standards, notes and finals align titles, subtitles and actions at the bottom on desktop and stack on smaller devices. Limited subtitles, wrapping buttons and aligned dividers protect titles. |
| **Notebook width** | Desktop shelves and knowledge cards match other content widths. Revised body, label and footer sizes. Phones return to one column. |
| **Finals segments** | Selected paper creation or exam stage gains a left stripe, tint and keyboard focus ring. Inactive stages have lower contrast. Phones keep one column. |
| **History detail** | Split 12 long entries on 11-02 into 26 groups covering finals, papers, exams, blanks, document math, full marks, export breaks, deletion retention, expansion, types, type cleanup, rebuild, grading layout, blank scoring, result difficulty, prompts, objective answers, random papers, AI grading, concept search, math and handwriting, subjects and skills, sources, open source, responsive layout and repository consistency. Merged three 11-08 blocks without duplicates. |
| **History cleanup** | Removed repeated notes after the 11-01 table. Standardized 10-30 headings as date · topic. Consolidated 11-08, keeping final historical dates independent of builds. |
| **Repository layout** | Moved the 20261108c screenshot from the end of 10-31 to its version. Documented a base of 8352 with 10 each of objective, fill-in and open questions per chapter and 1–5★ level plus 575 textbook supplements outside quotas. Tablet and desktop settings widths are 780 / 860. |
| **History checks** | qa-site-consistency compares README dates, titles, items, groups and table rows against each history block and verifies screenshot placement. Mismatches or missing files fail builds. |
| **Responsive review** | At 390 / 820 / 1440 inspected home, each subject’s overview, mistakes, templates, bank and standards plus notes, finals and history. No overflow or script errors. Long math scrolls within blocks. |
| **Read status** | Only opening an individual notification marks it read. Opening or closing the panel leaves unread counts and badge unchanged. |
| **Visible text** | Removed conflicting brand and mobile link aria-label values in favor of title hints. Light repository text increased to 10.5px and 9–9.5px text to 10px. |
| **Reclassification** | Moved 150 algebra applications with only a generic context prefix and 100 error analyses lacking diagnostic signals to calculation. Aligned titles and preserved 8825 / 55 / 825 with 10 per bucket. |
| **Quality gates** | QA, build and tests reject artificial application prefixes, algebra error analyses without diagnostic evidence and non-textbook title categories unlike category. |
| **Source archive** | Rebuilt source.zip from the working tree excluding node_modules, dist, backups, debug and generated outputs. Included SHA256SUMS. Extraction, npm ci, 40 tests, build and strict QA passed. |
| **Known limits** | README retains first-load parsing of a 14.9MB file, empty built-in verification/relatedEntries and some missing templateId values as unresolved constraints. |
| **Duplicate notices** | Only one identical toast remains visible during storage corruption or blocked recovery, even with repeated writes. |
| **Choice transfer** | Adding bank mistakes keeps A–D choices separated by blank lines with formulas rendered in details. |
| **Delimiters** | Recognize bare arithmetic like 1/n < b-a in Chinese. Normalize dollars, Unicode scripts, lim and Chinese fractions. Across 92837 bank, mistake and exam fields, raw=0 and formula tokens=0. |
| **MathML** | Changed display:inline to display:inline math with children set to revert. Fractions, matrices and scripts escape the 15px text line constraint while aligning with numbers. |
| **Subquestions** | Proofs and solutions start (1), (2) and similar parts in new paragraphs. Spaced long formulas scroll locally on phones without displacing later lines. |
| **Matrices and points** | Restored vmatrix row breaks in 3 analysis problems. Removed unmatched backticks in 62 points and dangling operators in 7, restoring complete math. |
| **Bank titles** | Removed repeated · N★ suffixes from 2400 economics titles. Badges alone show stars and headings stay intact. |
| **Math phrasing** | Standardized 6 mixed-language references to the Archimedean property in analysis and corrected 4 breaks before that term. |
| **Mobile actions** | Bank and mistake actions form two columns including Copy Markdown. Reviewed matrices, fractions and subquestions in bank, mistakes and exams at 390 / 820 / 1440. |
| **Math checks** | Chinese arithmetic, protected dates and IDs, retained choices, MathML boxes and two mobile columns bring tests to 40 alongside strict QA and consistency. |
| **Sticky bar** | A fixed-height sticky shell keeps time, answered count and Submit visible throughout the paper. Changing bar size leaves the text position stable. |
| **Automatic collapse** | After one screen down the bar contracts and stays narrow on partial upward scrolls. Returning to the top restores full information. |
| **Desktop interaction** | Hover expands, leaving collapses and clicks toggle either state. Submit and Leave temporarily avoid accidental toggles and preserve scroll. |
| **Touch** | Phones and tablets toggle with taps. Dragging down on the bar expands it without scrolling the paper back to the top or shifting touch position. |
| **Flicker prevention** | Removed height, padding and gap transitions. A fixed shell remeasures after language and long label changes. Wrapping avoids narrow overflow and repeated toggles. |
| **Exam gates** | Added sticky position, fixed shell, top guard, top-only automatic expansion, desktop hover/click and touch tap/pull tests. At 390 / 820 / 1440 across ten languages found no overflow or script errors. |

<img src="assets/v2/20261108e-changelog.png" alt="Site update history" width="820">

### 2026-11-07 · Typography and repository alignment

**9 items · 9 groups**

Kept chapter numbers and stars out of math, restored bank, template and mistake heading levels and checked 16 dates. Removed the future 11-06 reference from 11-05. Aligned README, CHANGELOG and screenshots and reviewed layout and math scrolling across phone, tablet and desktop.

| Group | Changes |
|---|---|
| **Bank titles** | Plain text prevents economics · 2★ breaking across three lines. The page heading reads Question bank with an exam-style and textbook subtitle. |
| **Heading structure** | Added hidden second-level headings to bank, templates and mistakes. Template sections moved from h5 to h4 with unchanged visual size and clearer screen-reader order. |
| **Dates** | Checked 16 history dates against build day. Removed the 11-06 reference from 11-05 so each block describes only that day. |
| **Repository docs** | README, CHANGELOG and GitHub README agree on 11-07 with 9 items / 9 groups. Confirmed nine distinct badge colors and 20261107 screenshots. |
| **Device checks** | At 390 / 820 / 1440 reviewed home, all four overviews, mistakes, templates, banks and standards, notes, finals and history. No overflow or script errors. Long math scrolls locally. |
| **Delimiters** | Stray dollars in mistakes no longer expose later LaTeX. Inline and display formulas and x in code blocks render as intended. |
| **Matrices and transposes** | Corrected transpose superscripts, scripts and long expressions in matrix proofs. Blocks scroll horizontally without mixing raw commands with text. |
| **Bank points** | Restored truncated solution points in 23 items (15 algebra and 8 geometry), rejoining split formulas. |
| **Gates** | Markdown tests count math and check stray dollars and exposed LaTeX. QA and builds fail on truncated formulas or unmatched dollars. |

### 2026-11-06 · Dates, builds and holidays

**3 items · 3 groups**

Build IDs use the actual local date. History and docs dropped fixed 2026-11-05. Check builds, three layouts and docs before release. Adopted the General Office of the State Council’s 2027 holiday schedule for peak pricing on holidays and adjusted workdays.

| Group | Changes |
|---|---|
| **Date alignment** | Local dates replace hardcoded 2026.11.05. This build, history and docs use 2026-11-06. |
| **Release checks** | Compare build ID, history, README and live pages across three device sizes before release to keep version and document dates aligned. |
| **2027 holidays** | The official 2027 notice covers New Year 1/1–1/3, Spring Festival 2/5–2/13, Qingming 4/3–4/5, Labor Day 5/1–5/5, Dragon Boat 6/9, Mid-Autumn 9/15 and National Day 10/1–10/7. Adjusted working dates 1/31, 2/14, 5/8, 9/26 and 10/9 use weekday peak pricing. |

### 2026-11-05 · Data protection, formulas and open source

**47 items · 47 groups**

Updated four subject skills, concept search and math rendering. Rewrote 150 proofs and 46 counterexamples, fixed duplicate choices in 187 questions and added 575 textbook problems. Audited 8825 items with over 200 corrections. Strengthened saving, backup and multi-tab merging.

| Group | Changes |
|---|---|
| **Skill sync** | Regenerated bundled skills with new advanced-algebra ch01–ch10, revised mathematical-analysis ch01–ch23, six updated analytic-geometry chapters and a new introductory chapter 0 bringing western-economics to 17 chapters. |
| **Concept search** | Title matching ignores 的 and 性 so function continuity finds chapter four instead of one. AI cannot replace direct local explanations with a no-results message. Regenerated skills.json. |
| **Formula rendering** | Bank, mistakes and exam explanations use Markdown + Temml without exposed LaTeX. Chapter search includes body matches so normal equations find chapter three. |
| **Math alignment** | Inline math follows text and long expressions scroll. Bank, mistakes, exams and concepts share fonts, line heights and numeral baselines without floating math, clipping or misalignment across devices. |
| **Interface** | Avoided orphan characters in night titles. With 0 mistakes show 0 mistakes and an empty state without a false recent timestamp. Standards use GA / MA / GE / WE and double dollars for displays. Footer says Local first with backup export/import. Mobile standards use 24/50/26 columns and templates a single chapter column. |
| **Repository** | Kept nine badge colors. Geometry count is 1199. Added 3554833568@qq.com and four skill links. History and screenshots match 2026-11-05. |
| **Open skills** | Added skills/ directories advanced-algebra, mathematical-analysis, analytic-geometry and western-economics with source, copyright and personal study limits. |
| **Solution quality** | Replaced 150 one-line or generic theorem solutions with exam-ready proofs giving hypotheses, definitions or theorems, stepwise reasoning and conclusions. |
| **Question types** | Removed proof or derivation tasks from 37 objective problems (18 blanks + 19 choices). Limit definitions ask for N or δ, sequences of functions for limits and economics comparisons for a conclusion. |
| **Device math** | Aligned bank, mistake and exam formulas with text. Single numbers stay inline and matrix rows and columns are restored. Long blocks scroll with hints. Cleaned broken expressions and raw LaTeX. |
| **Reasoning** | Rewrote 46 counterexamples corrupted by ·2 mutations and fixed 3 formula-only case discussions. Answers to 150 proofs now state conclusions directly. |
| **Textbook exercises** | Added 575 textbook exercises, comprising algebra 47, analysis 69, geometry 299 and economics 160 with original prompts, standard solutions, concepts and pitfalls. The original 8352 questions and page features remained unchanged. |
| **Wrapping** | Removed the 20ch home heading limit to avoid isolated final characters. Inline choice and solution math keeps “A. Whenever AB is defined, AB=BA” together. |
| **Visual consistency** | Aligned heading levels, body width, header gaps and card spacing across home, overview, mistakes, bank, templates, standards, notes, finals and history. Shared serif display and sans-serif body with phone, tablet and desktop sizes. |
| **Choice deduplication** | Reviewed 8825 questions and fixed 187 objective problems with duplicated formula variants. Kept the unique correct choice and letters, replacing distractors with distinct changes to conditions or signs. |
| **Quota audit** | Verified 55 chapters × 5 stars × 3 formats = 825 buckets with at least 10 each. No filler needed. minQuota fails builds below 10 per bucket. |
| **Factor 2 check** | Reviewed prompts, answers, solutions, analyses and choices across 8825 questions for spurious multiplication by 2. Build rejects trailing ·2 in prompts, answers, solutions and choices. |
| **Solution openings** | Standardized 1866 open-response solutions with Proof or Solution according to task without changing answers or analysis. Builds require Solution, Proof or Answer. |
| **Page checks** | Added tools/qa-site-consistency.js to check total and subject counts and dates through build day. Reject mixed mistake and bank prefixes, stale counts and conflicting local-only and self-hosted wording. |
| **Data protection** | Migration now preserves entries, attachments, mastery and reviews when clearEpoch is absent. Corruption retains original localStorage bytes for recovery download instead of writing empty state. |
| **Sync safety** | Separated local edit counters from server CAS revision. A 409, newer cloud state at startup or background fetch cannot silently overwrite pending edits. Old upload responses cannot retimestamp or mark newer edits synced. |
| **Cleanup** | Removed appended chapter material from algebra GA-TX005/014/024/030/043 analyses and pitfalls. Completed GA-TX005/014/043 conclusions. Rechecked GA-TX043 least squares determinant and solution without premature rounding. Remapped 547 old problems by chapter and concept retaining legacyTemplateId. Replaced proof endings with results in 30 calculations. |
| **Paper fixes** | Editor preview displays all choices. Finals material insertion keeps options/correct, standard solution, analysis and points/pitfalls. Both AI paper and exam paths validate distinct nonempty A–D options with a correct choice. |
| **Quality regressions** | Added 18 behavior tests and GitHub Actions covering migration, corruption, disabled localStorage, malformed routes, unsafe Markdown links, blank markers, sync conflicts, portable skills, static path boundaries and generated pages. |
| **Word matrices** | Native OMML matrices and piecewise functions use xmlns:m in document.xml instead of text like (2 3 -3 …). Fixed 25 single-backslash cases separators in analysis/geometry to double. Mapped \ne to ≠ in choices. Repaginated in Word and reviewed PDF pages. |
| **Notation** | In MA-0451–MA-0504 continuity problems replaced mistaken equality with \Rightarrow or \iff in 54 cases and called them propositions. Restored 6 accidentally replaced blank answers. Intermediate value conditions place μ between f(a) and f(b). |
| **Proof conclusions** | Replaced generic endings in 150 theorem answers with specific statements such as continuity of f at x0. Complete proofs remain in standardSolution. Strict QA rejects identical placeholder answers and solutions. |
| **Proof answers** | Replaced generic proof endings with actual conclusions for 405 more questions (algebra 163, analysis 195, geometry 47). Kept full proofs in standardSolution and added QA rejection for vague answers. |
| **Propositions** | Replaced blanket true answers in 46 items with individual judgments and grounds. MA-0810 is false with a counterexample to missing L’Hôpital conditions. MA-1557 lacks substitution conditions. Fixed mistaken equality for implication/equivalence in 18 prompts. |
| **Individual review** | Subject workflows audited 8825 questions (1547 algebra, 3519 analysis, 1199 geometry, 2560 economics). Over 200 fixes include MA-0075/0079/0093 answer conflicts, GE-B758/788/818/848/878 tangent planes, 13 missing geometry answers, 9 economics derivations/editorial notes and 31 incomplete algebra answers. Reclassified 75 mislabeled analysis questions. |
| **Categories** | Across analysis chapters nine through thirteen reassigned 75 counterexample/existence items. Moved 25 choices and 25 judgments to conceptual distinctions and 25 correction blanks to formula blanks. Updated titles, tags, concepts and methods without changing math. QA/build counts became conceptual 875, formula blanks 850 and counterexamples 750. Concepts allow choices or judgments. |
| **Choice rewrite** | Replaced generic distractors in 40 problems. Independent Gaussian elimination on 30 algebra rank problems for 3×3 / 4×4 matrices yielded distinct 0/1/2/3 or 1/2/3/4 candidates. For 10 geometry problems offer two ruling families, one, no ruled surface or undetermined. Retained letters and prompts. |
| **Symbols** | Repaired 107 fields across 27 questions, restoring \Rightarrow / \iff from = and \not from -. Fixed 6 negative squares like \sqrt{-4^2+...}, GE-TX202 row separators and ≠ stored as a newline. |
| **Blank answers** | Changed 20 geometry comparison blanks to unique results (5 general sphere equations, 10 surface types and 5 conic types). Shortened 43 economics comparisons to agree, disagree or partly agree. Analyses retain both methods. |
| **Answer alignment** | Resolved 11 inconsistent or incomplete answers including reducibility over R in GA-B0116/0117, uniqueness t≠7 in GA-B0386/0387, orthogonality a=0 in GA-B1286/1287, triple product signs in GE-B145/146/147 and missing final equal signs in MA-3338/3343. |
| **AI generation** | Reject choice brackets without choice type, fewer than 4 options, empty or duplicate choices, blanks without ____ and missing answers. Fall back to the standard bank. |
| **Interface adjustment** | Home headings cap at 58px and interior titles at 34px. Actions align bottom on desktop and top on mobile. Static storage copy mentions local save and backup transfer without server.js. Replaced duplicate English eyebrow with FINAL REVIEW / Review and papers. Standards appendix omits · to avoid math parsing. History defaults to 6 groups with Expand all. |
| **Sign cleanup** | Simplified rational coefficients in 57 algebra completing-square problems with 154 instances of +-, negative denominators and nested fractions. Restored single signs and ordinary fractions. Four-subject scans for +-, -+ and negative denominators returned 0. |
| **Quality gates** | Strict QA and build reject ≥2 generic filler options, letter mismatch, empty or repeated choices, blank counts other than 1, damaged operators, single-backslash digits, incorrect negative squares under radicals and newlines inside $...$. |
| **Save receipts** | Editor and notes confirm only successful local writes. Full quota, disabled storage and corruption preserve dialogs and drafts with guidance to repair storage or export. |
| **Multiple tabs** | Read and merge other tab changes before writing. Keep additions from both. For conflicts retain the newest entry and save the other separately as a labeled copy. |
| **Import checks** | Validate structure and version before import. Reject files above 30MB, unsupported newer versions, invalid field types and truncated gzip without touching existing data. Clean malformed collections like null notebooks/pages before merge or replacement. |
| **Formula fallback** | Restored bare Σ, lim/sup/max, Unicode minus, a_n=____ and intervals [a,b]. Across 44,698 prompt, solution, choice and template fields detected 0 math-raw cases. |
| **Code protection** | Code blocks and spans retain `$x$` and `\frac{1}{2}` literally while formulas outside render normally. |
| **Holiday calendar** | Kept official 2026 dates. Pending integration of the 2027 calendar, fixed New Year, Qingming, Labor and National Day dates ensure 2027-01-01 is a holiday. Warn about uncertainty for missing years. |
| **Template counterexamples** | In algebra T-01-03 replaced x²+1 with x²−2 to show irreducibility over Q need not imply it over R. T-01-04 uses derivative notation f^(k−1)/f^(k) for repeated factors to distinguish powers. |
| **Tests** | Added 6 tests for malformed collections, corruption, tab merges and copies, 2027 fallback, counterexamples and derivatives, code LaTeX and underscores. Total 24. |

### 2026-11-04 · Bank and interface

**9 items · 9 groups**

Rebuilt all subjects by chapter, stars, type and category with 8350 questions across 55 chapters. Each level per chapter has 10 objective + 10 blanks + 10 open responses. Each of 10 categories has 10%. Unique prompts include answers and full solutions.

| Group | Changes |
|---|---|
| **Bank rebuild** | Cleared and rebuilt from subject skills with algebra 1500, analysis 3450, geometry 900 and economics 2400, reported as 8352 across 55 chapters. Per chapter and star 10 objective + 10 blanks + 10 open responses, 15 per chapter/category and 10 categories at 10% each. Unique prompts avoid old duplicates and include solutions, analysis, answers, points and pitfalls. |
| **Build threshold** | build.js runs qa-bank-strict.js --strict-difficulty first. Structure errors or difficulty warnings prevent dist output. |
| **Validation** | tools/qa-bank-strict.js checks chapters, stars, categories, types, global uniqueness, category/type constraints, fields, options, blanks, sources, $ delimiters and legacy duplicates. --strict-difficulty makes warnings fatal. |
| **Difficulty** | Recalibrated using complexity, proof, discussion, counterexample or error task and solution length. From 1★ definitions to 5★ combined proofs, constructions and parameters, retain 10 per chapter, star and format. |
| **Spacing** | Removed excess spaces inside \text{, around delimiters, between Chinese characters and around equals and plus signs in questions and choices. Strict QA blocks future AI spacing errors. |
| **Finals** | Separate exam and paper columns. Enlarged bold AI opening in rules. AI supports blanks and preserves partial output on failure. Paper and exam history exports to DOCX/PDF. Results retain prompts and stars. |
| **Consistency** | Aligned headings and footers across home, overview, mistakes, templates, bank, standards, notes and finals. Standards use GA / MA / GE / WE with GA-001 and wrapping mobile tables. Reduced tablet home top space. Removed conflicting local-only and self-hosted footer wording. |
| **Repository** | Kept nine different badge colors, updated history and screenshots to 2026-11-04, corrected description to 8352 questions and rechecked Public + MIT. |
| **Dates and notifications** | Checked each date through 2026-11-04 for duplicates or contradictions. Notifications include only this round’s changes. |

### 2026-11-03 · Question bank design

**5 items · 5 groups**

Defined exam-style structure across four subjects, 55 chapters, 1–5★ and 10 objective + 10 blanks + 10 open responses per level, reported as 8350. Set 10 category proportions, 3-point objective scoring, 6+6+15 exams, filters, hidden markers and math layouts across devices. Rebuilt on 11-04.

| Group | Changes |
|---|---|
| **Structure** | Targeted 55 chapters with 1–5★ and 10 objective + 10 blanks + 10 open responses per star, reported as 8352 (algebra 1500, analysis 3450, geometry 900, economics 2400). Cleared and rebuilt on 11-04. |
| **Fields** | Each item includes prompt, choices, answer, exam solution, detailed analysis, key steps, pitfalls, source, stars, chapter and one of 10 types. Exclude IDs, chapter names and recognition cues from prompts. |
| **Exam format** | Set 6 objective + 6 blanks + 15 open responses. Objective and blanks earn 3 each. Allocate remaining marks by difficulty for 100 total in 0.5 increments. Hide type markers. |
| **Interface and filters** | Set chapter, 10 types, response format, template, difficulty and counts. Aligned heading and spacing rules across home, overview, mistakes, templates, bank, standards, notes and finals. |
| **Responsive math** | Use Temml, inline baselines and horizontal scrolling for long math. Acceptance widths are phone 390, tablet 834 and desktop 1440. |

### 2026-11-02 · Concept search and site consistency

**26 items · 26 groups**

Expanded finals, practice papers and exams with 24–30 questions in choice, fill-in and open-response order. Search adds concept details, textbook references and saving to notes. Handwriting uses blank sheets. Aligned math, subjects, skills and source paths. Opened the repository under MIT and checked history.

| Group | Changes |
|---|---|
| **Final review** | Divide available days until the exam into foundation, intensive training and final simulations. Add mistake and bank materials. Papers cover one subject each. |
| **Practice papers** | Select by duration and chapters, reorder, rewrite, insert images and annotate by hand. AI can regenerate from edits and images. Objective items cap at 7 points. Weight open responses by difficulty. Export DOCX / PDF. |
| **Exams** | Choose chapters for AI or bank generation. Show Ready only after generation and rules on Start. Hide questions until then. Submit early after 30 minutes. Lock concept search, mistakes, bank, templates, notes, standards, history, overview and index even via direct links until submission. Results and printed/exported answers include rubrics and detailed scoring. All subjects cover all chapters including analysis twenty-three and algebra ten. Fixed Vandermonde solution notation, scripts and ∏ in standards and double dollars forcing inline exam math onto separate lines. |
| **Fill-ins** | Added single-answer blanks with objective weighting, typing or handwriting. The 24–30 questions follow choice, blank and open order. Failed generation falls back to the bank. Local grading fills omissions. Save new AI questions once. Papers retain exam solutions, analysis, points and pitfalls with 0.5-point increments. |
| **Document math** | Fixed DOCX \boldsymbol becoming boldsymbola. \parallel displays as ∥. Numeric fractions use 1/2. Convert vectors, scripts and common symbols to Word-readable text. |
| **Full marks** | Fixed displayed 100.5 by normalizing smart allocation in 0.5 increments to 100. Values sum to exactly 100 and displayed full marks cap at 100. |
| **Export breaks** | Convert literal \n to paragraphs on web, print, PDF and DOCX. Restore Q^* as Q* and align formulas, numbers and IDs by line. |
| **Deletion** | Removing papers or exam records keeps originals in mistakes, bank and finals materials. Buttons and confirmations for paper or item removal explain retention. |
| **Expansion** | Reported 8352 questions (algebra 1500, analysis 3450, geometry 900, economics 2400). Across 55 chapters and 1–5★ levels at least 10 each include exam solutions, analysis, answers, key points and pitfalls. Builds validate coverage and fields. |
| **Formats** | Each chapter and star gets 10 objective, 10 blanks and 10 open responses. Objective items have four choices and a key. Blanks have unique answers. All include solutions, analyses, answers, points and pitfalls. |
| **Type cleanup** | Removed questions asking about recognition cues, standard steps, key formulas, type traits, applicable conditions, pitfalls, variations or full procedures. Use proposition judgments, mathematical completions and proofs. Builds reject metadata prompts across all formats. |
| **Bank redesign** | Replaced all template ID, chapter and type blanks with 2750 content questions. Correct options give standard conclusions and distractors describe wrong methods. Builds block metadata regressions. |
| **Scoring layout** | A three-column rubric grid with inline math removes gaps. Unified one-sided limit notation and punctuation. AI scoring, results and DOCX share cleanup. |
| **Empty answers** | Unanswered items earn 0 and remain unmastered. Normalize to at least 0.5 per item and 100 total. |
| **Difficulty** | Exam results show stars from grading or original papers for older records so historical and new papers agree. |
| **Prompts** | Retain complete prompts from grading and list all objective choices beside error causes, standard solutions and detailed scores. |
| **Objective answers** | Results and exports show letter and text together. Choice, AI and local grading share letter normalization. |
| **Random papers** | Bank exams sample selected chapters with varying combinations and order. Rules, 24–30 questions in objective, blank and open order and 0.5 increments match AI exams. Fill each format proportionally rather than just one choice and blank. |
| **AI grading** | Grade individually after submission with total, mistakes, standard solution, analysis, answer, points and pitfalls. Recognize handwriting before grading. Local keys complete partial results. |
| **Concept search** | Use subject skills for details, textbook chapter, section and page. Show Chinese before English and switch the current view to the matched subject. Prefer matching definitions, theorems or concepts. Report misses without substituting nearby chapters. The lower-right action saves text, source and tags in knowledge notes. Notify subject, concept and location or subject, miss and suggestion after each search. |
| **Math and handwriting** | Align inline math with Chinese using Temml inline math for top-level mrow. Convert backtick formulas and trim bold spacing. Normalize A⁻¹, MRS_1_2, |A| ≠ 0 and AB ≠ BA to LaTeX without code or red raw text. Fixed merged subscripts, damaged history and double-escaped guide backticks. Site checks found no raw fallback. Blank unlined sheets retain pen, eraser, width, undo, redo, clear and automatic growth. Mistake annotations and exams expand and scroll when a stroke ends near the bottom. |
| **Subjects and skills** | Exams, mistakes, concept search and footer display actual subjects and skills. The active tab or exam controls sources without stale chapter overrides. Duration cards stay together. |
| **Paths** | Show all subject directories without trailing `/错题本.md` or duplicate geometry notebook directory. |
| **Open source** | Opened source with MIT License, layout, build commands and online/offline instructions. Distinct README badges share consistent versions and dates. |
| **Responsive layout** | Reworked titles, text, headers, cards, buttons and spacing. Phones rearrange exam bar, prompts and choices. Tablets use two choice columns and desktop retains split panes. Prevent silent math and path overflow. Wide mobile inline math scrolls separately, displays retain hints, actions wrap and tables scroll without clipping. Finals and notes link to four overviews. Top tabs stay together with separate finals and notes. |
| **Repository consistency** | Removed duplicate README history and aligned versions, release dates, badges and history. Updated screenshots and builds to match features. Enforce update titles within 10 characters at build time. |

### 2026-11-01 · Final review and mock exams

**11 items · 11 groups**

Schedule by exam date. Separate paper and exam views offer chapters, AI questions, editing, smart scores and DOCX/PDF. Exams include rules, timing, handwriting grading and archives. Revised site typography, headers, cards, history, multilingual navigation, countdown, transparent writing surfaces, attachments, enlarged previews, aligned bars, borderless printing, open-response areas, rubrics and three layouts.

| Group | Changes |
|---|---|
| **Final review** | Set date and duration to divide remaining days into foundations, intensive practice and simulations. Distribute mistakes and bank questions across daily checklists. Schedule updates immediately when settings change. Add either source to materials. Each paper uses only the current subject. |
| **Practice papers** | Select by chapters and duration with more questions for longer papers. Reorder, edit prompts and answers, insert mistakes, bank items or images and annotate by hand. AI can transcribe image math and regenerate from edits. Weight by type and difficulty, cap objective items at 7, weight open responses by difficulty and total 100. Edit or reallocate marks. Keep partial AI output. Export DOCX or print to PDF with separate sections, one choice per line and ruled response space. |
| **Exams** | Choose chapters for AI or bank papers. Ready appears after generation. Start shows rules with an enlarged bold warning about AI grading and legible handwriting to avoid missed or incorrect marks. Acceptance starts timing and reveals questions. Among 15–20 questions regular and intermediate predominate over basic and hardest items. Objective precedes open with increasing difficulty within groups and read-only scores. Tap choices, type or handwrite. Writing expands manually or automatically with pen, eraser, width, undo, redo and clear. Submit after 30 minutes or automatically at expiry. Leaving or closing does not pause timing. Chapters derive from textbook templates and bank. Missing AI, network failure, timeout or insufficient output falls back to bank. Early submission lists unanswered numbers and types for completion. |
| **Grading and archive** | Prefer per-question AI grading with total, errors, standard solutions, analysis, answers, points and pitfalls. Recognize handwriting first and review conservatively against local standards when unreadable. Use local keys for missing AI results. Save new AI items to bank. Add selected results to mistakes retaining choices, wrong selections, typed or handwritten answers, errors and stumbling blocks. |
| **Bank and records** | Keep papers and exams including AI papers, handwriting, grading and history for viewing, retakes, resumption, DOCX/PDF or individual, multiple and all deletion. Active exam deletion confirms twice and warns about ending answers and timing. Assign missing chapters using prompt, title, points and template ID, migrating mistakes, bank, templates and papers. Manage paper and exam histories separately. JSON backups include both plus active drafts for merge or replacement. |
| **Responsive layout** | Unified titles, body, headers, cards, buttons and spacing across welcome, overview, mistakes, bank, templates, standards, notes, finals and history. Separate paper and exam panes with device-specific headers. Focus mode hides sidebar and top bar. Phones rearrange exam bar, prompts and choices. Tablets restore two choice columns. Mistake filters use three rows with segmented headers. Long math cards show scrolling hints. Taller mobile and tablet canvases grow and follow strokes. Finals and notes align left links and right search/tools. |
| **Navigation and timing** | Separate finals and notes links remain clickable with wrapped translations. Stopped non-Chinese countdown flicker from translation loops. Only digits change every second. Submit updates on state or language changes and skips automatic translation. |
| **Handwriting and repository** | Made exam canvas transparent, cleared old white backgrounds and eraser traces and resampled on resize. Eight distinct repository badge colors. Aligned history, screenshots and descriptions and regenerated site and repository feature images for the build. Corrected 10-28 counts and 10-29 title. |
| **Printing** | Practice and exam papers use borderless A4 with internal padding and empty window titles. Instructions recommend disabling browser headers and footers to hide about:blank, date and document title. |
| **Answer areas and grading** | Print and DOCX use 18–30 ruled lines by score. AI papers include solutions, analysis, points and pitfalls. Reference answers include rubrics and detailed marks. Results show individual criteria. |
| **Language and math** | Prompts, proofs, solutions, analysis, templates and concepts use formal academic language. All math pages use Markdown + LaTeX. AI entry, generation, assembly and grading require $...$. Normalize common scripts, radicals, equations, matrices and determinants in older problems. Clean raw commands, backslashes and extra dollars before DOCX/PDF. |

### 2026-10-31 · Notifications, reviews and notes

**4 items · 4 groups**

Five difficulty levels, schedules, notification math, date/star indexes, smaller notebooks, AI diagnostics and backups without AI settings.

| Group | Changes |
|---|---|
| **Notifications** | Added upper-right access except welcome, which uses lower right without its old top icon. Red badges count unread items. Preview or expand messages and delete individually, in selected batches or all. Phones use a bottom drawer, larger devices an overlay. Order is language, settings, notifications. Store action, success and failure notices for rereading except notification removal and clearing. Mobile welcome uses a horizontal 32/36px toolbar matching desktop. Show exact date, time, target and page context. Updates include date, summary and items. Both preview and full text render Markdown and LaTeX. Unique internal build IDs trigger one first-load notice with all new changes without repetition. Off-peak labels distinguish weekends and holidays with holiday priority. Same-day additions appear separately as supplements. |
| **Mistakes** | Regraded mistakes and bank content from 1–5 stars. Minimum review counts are 1★ 20, 2★ 21, 3★ 22, 4★ 24, 5★ 28. Cause, key points and variations refine schedules up to 32 nodes through D1800. Entry and preceding check-in times unlock variable intervals. Missed days cannot be cleared together. Roll back invalid historical check-ins. Added descending IDs, ascending difficulty and date/star indexes. D1 opens on entry day and later reviews follow from next day with only the current node available daily. Live combined counts prevent displaying 6 but listing 1. Compact desktop row combines chapter, template, date, stars and sort. Clear beside the count resets all. Space display math from following lines and avoid cramped inline matrices and fractions. |
| **Notes** | Left-aligned three-column shelves use 220px cards and 18px gaps. Equal heights align new cards, titles, page counts and actions. Tablets use two columns and phones one. |
| **Settings** | Swapped staging and reasoning controls without changing AI or smart entry functions. Diagnose failures by checking API key, protocol, Base URL and model. Backups omit all AI settings. |

### 2026-10-30 · Skills, translation and interaction

**8 items · 6 groups**

Renamed algebra skill, distinguished ten-language layout and tone, added settings access, staging previews, reasoning and linked reviews and aligned typography.

| Group | Changes |
|---|---|
| **Skills** | Renamed /linear-algebra to /advanced-algebra across bank, smart entry, sources and interface. Normalize old skill IDs and translations on load. |
| **Languages** | Cache v10 standardizes math terms, Chapter N: and § N formats and spaces between words, symbols and inline tags in nine translations. Japanese, Korean and both Chinese scripts share sizes, spacing and heading fonts. |
| **Languages** | Prompts, proofs, solutions, analysis, templates and concepts use formal academic prose. Welcome, reminders, questions, empty states and confirmations address readers warmly in the second person. All ten translations and AI prompts follow these rules. |
| **Layout** | Mobile overview actions wrap and mistake source gets its own row. Narrowed sync password field. Mastery hints use 13px. Aligned site typography, headers and spacing. Fixed punctuation spacing around translated tags. Index, recent changes, annotation titles and points render Markdown + LaTeX. Protect formulas during translation and restore verbatim. Remove repeated timestamps from sources. Browser title uses brand alone. Subject abbreviations appear in headers and second home title line. |
| **Settings** | Language and translation shows current language and opens selection. Standardized AI and smart entry heading without stray space. Reasoning toggle and low, medium, high and extra-high settings synchronize with smart entry. Removed repeated default-on text. |
| **Smart entry** | Staging shows image thumbnails, multiple-image counts and full-size paging. Text previews show three lines with expand and collapse. Missing text leaves no blank placeholder. |
| **Smart entry** | Tap problem and wrong-solution images for full view. All protocols and models default to high reasoning, adjustable through four levels or off. DeepSeek budget rises to 64K, retries empty results at 128K and tries once more with fallback if still empty. |
| **Mistakes** | Check-ins add review records and clear pending labels. Undo removes matching records with immediate notice. Mastery toggles add or remove records. Load fills missing mastery records and removes obsolete ones. |

### 2026-10-29 · Translation, fonts and layout

**18 items · 4 groups**

Resumable translation, terminology, subject abbreviations, typography, top bars, notices, empty notebooks and mobile headers.

| Group | Changes |
|---|---|
| **Languages** | Failed batches enter a background retry queue with 5–30 second backoff until all translations finish. |
| **Layout** | History, theme, language and settings icons use 18×18 with 1.6 strokes. Theme now uses matching SVG. |
| **Layout** | Expanded desktop mistakes show plain solutions and analysis side by side. Math takes full width. Removed fixed character limits to use available space. |
| **Layout** | Site notices fit one line with LOCAL FIRST. A paper preview fills the right of the empty notebook. |
| **Layout** | Translated subject cards put horizontal statistics below descriptions to eliminate right-side gaps. Chinese stays unchanged. |
| **Layout** | Descriptions, guidance and empty states wrap to available width without fixed ch limits or premature balanced breaks. |
| **Fonts** | Translated text, labels and brand match Chinese sizes. Only top navigation tightens to available space. |
| **Fonts** | Body, descriptions, forms and controls use sans serif. Large Chinese headings, brand and seal retain Song type. Translated page and content headings use sans serif. |
| **Fonts** | Reduced headings and body one step. Desktop home uses 66px, page titles 37px and text 14.5px. Mobile follows. Home remains left aligned with natural space to the right. |
| **Layout** | Wide headers keep actions in one row beside descriptions. Narrow layouts allow horizontal scrolling. |
| **Layout** | Subject names have fixed width and ellipsis. Navigation uses remaining width. Tighter translations show all six links at 1440 / 1484 without overlap. |
| **Layout** | Compact navigation only where needed. Longer Latin languages use 12.5px / 8px on desktop. Japanese, Korean and Traditional Chinese match Chinese at 13.5px / 24px for 1440 / 1484. All compact at 901–1420. Mobile matches Chinese. |
| **Layout** | Brand and four abbreviations occupy separate lines with wrapping abbreviations in Chinese and English. |
| **Mobile** | Two rows preserve full brand and full-width search below with the desktop Search questions / concepts placeholder. Right icons clear the input. |
| **Languages** | Academic translation prompts follow target textbooks and journals and preserve formulas, IDs, citations and personal names. Check formulas, omissions and remaining Chinese. Retranslate older cache entries after upgrade. |
| **Languages** | Cache v7 expires awkward literal translations. Nine fixed glossaries cover frequent navigation, actions and headings. Retranslate body in textbook and journal style with language-specific interface rules. |
| **Languages** | Nine brand subtitles abbreviate the four subjects as Alg. · Anal. · Geom. · Econ. instead of full names. |
| **Languages** | Fixed short names such as Four-Subject Notebook, 四科目ノート and Cahier des quatre matières replace long literal translations. |

### 2026-10-28 · First-use notice and validation

**8 items · 6 groups**

Initial notice, date and chapter checks, fixed algebra order, headers and translation fixes for search and browser titles.

| Group | Changes |
|---|---|
| **Welcome** | On first welcome without AI, a gentle notice explains that mistakes, templates, bank and notes work independently. Configure AI when needed for smart entry, translation or autocomplete. |
| **Welcome** | Browse, upper-right close and Settings mark the one-time notice read so it stays dismissed. |
| **Settings** | Reset clears the read flag and allows one reminder on returning to welcome. |
| **Mistakes** | Lists, overview, editor, export and backups share YYYY-MM-DD HH:mm weekday, e.g. 2026-10-21 22:20 Wednesday. |
| **Mistakes** | Automatically migrate dates on load, backup import and cloud sync. Editing or adding dates fills weekdays. |
| **Textbooks** | Use chapters 1–10 in algebra overview, filters, templates, bank and standards. Reorder saved mistakes, templates and bank by chapter on load and persist locally. |
| **Layout** | Fine dividers and shared baselines align titles, descriptions and actions. Chapter jumps leave space below the top bar. |
| **Languages** | Retranslate search placeholders and browser titles on language switch, resize and redraw to avoid reverting to Chinese. |

### 2026-10-27 · Protocol controls, pricing periods and languages

**14 items · 6 groups**

Protocol selector, off-peak staging, translations, compressed backups, combined notes, settings and standards layout.

| Group | Changes |
|---|---|
| **Interface** | Protocol and model selectors share width, height, radius, border, padding and dropdown arrow. |
| **Smart entry** | DeepSeek / DeepSeek Harness notices follow published weekday peaks 09:00–12:00 and 14:00–18:00. Weekends and statutory holidays are off-peak all day at half peak price. |
| **Smart entry** | Stage text, hints, question images and wrong solutions locally for later off-peak entry. Remove after successful generation. |
| **Interface** | A preferred name in Settings personalizes greetings such as Good afternoon Xiaolin. Leave blank to omit the name. |
| **Interface** | Staging uses a pricing timeline, empty queue illustration and numbered pages. Reduced unused space across devices and added dark mode. |
| **Interface** | Keep cancel/confirm actions and remove redundant lower-right Close. Smaller footer notes align left. |
| **Layout** | Reorganized Settings and sync into appearance/name, AI and smart entry, sync/data and about/updates. Paper motifs fill empty states. |
| **Layout** | Standards quick card covers five essentials, D1–D30 and ID prefixes beside desktop text or stacked on phones. |
| **Layout** | Verify phones at 390, tablets at 834 / 1112 in both orientations and desktop at 1440 including dialog height and overflow. |
| **Notebook** | Added Obsidian-style knowledge notes with Markdown, [[links]], backlinks, tags, full-text search and graph, included in JSON backups. |
| **Notebook** | Combined notebooks and knowledge notes with All / Notebooks / Knowledge filters, shared search and same-page opening. |
| **Languages** | A 10-language menu sorts by English name A–Z and remembers selection. Configured AI generates and caches interface and content translations. |
| **Languages** | Translate short fragments, math-adjacent text, placeholders and titles. Prioritize visible UI and short strings in parallel. Long text completes in background without blocking dialogs on failure. Widened settings and history and reflowed translated headings, branding and two-column history. |
| **Backup** | Smart entry generates all fields in the selected language. Backup pretranslates content and outputs gzip .json.gz. |

### 2026-10-26 · Notes, scanning and question bank

**25 items · 7 groups**

Reviewed note page flow, automatic bank and template filing, chapter sorting, mobile scans and updates.

| Group | Changes |
|---|---|
| **Notes** | Insert blank and scanned pages after the current page and duplicates after the original. |
| **Notes** | Batch deletion lets users choose multiple pages, select all, delete selected or cancel. Removing the last page removes the notebook. |
| **Export** | Separated scope, pages and format in the export dialog with clear grid selection. |
| **Notes** | Thicker pen defaults to 12 with maximum 56. Eraser defaults to 48 with maximum 140. |
| **Notes** | The 15 colors use black by default, dropping ink and ordering white, gray, brown, red, rose, orange, gold, yellow, grass, green, teal, cyan, blue and purple. |
| **Notes** | Expanded to 10 paper types including black, navy, pink and blue-gray. Use white ink for blackboard notes. |
| **Settings** | Reset clears mistakes, notes, AI configuration, sync password, theme and settings, retaining only templates and bank. |
| **Interface** | Mobile undo and redo retain horizontal toolbar and button positions. |
| **Interface** | Switching highlighter, eraser, lasso or line keeps a steady two-row mobile toolbar. |
| **Interface** | Mobile header actions fit one row with a shorter Import label and visible Export. |
| **Interface** | Two toolbar rows group mode, tools, nib, colors, paper and width above insert, undo and save. Color and paper palettes use two compact rows. |
| **Interface** | Picking a color while erasing restores the last pen, highlighter or line and previous nib. |
| **Interface** | Empty library shows Start your first notebook in two columns with cover at left and guidance, create, scan and import at right. Hide export and batch delete. |
| **Notes** | New pages inherit current paper including black. |
| **Interface** | Removed duplicate New page from the editor heading. Sidebar and bottom tabs retain it. |
| **Interface** | Mobile scanning stacks preview, filters, adjustments and current scans above a fixed footer without covering guidance. |
| **Bank / templates** | Manual and smart mistakes enter the matching bank with variations. Answer templates join the corresponding library automatically. |
| **Bank / templates** | Expanded questions show exam solution, analysis, answer, points and pitfalls. New mistakes also generate points and pitfalls. |
| **Mistakes** | Remember ascending or descending chapter sorting locally across reloads and reopening. |
| **Transfers** | JSON includes templates and bank. Skip identical items on import and renumber collisions by chapter order. |
| **Interface** | Four subject indexes use only ID, chapter, question and status, readable without desktop scrolling. |
| **Interface** | Unified entry standards and review across four subjects with fields, numbering, writing format, D1–D30 schedule and maintenance. |
| **Interface** | Smart crop detects four corners, removes background and preserves tilted paper outlines. Keep originals with a notice on detection failure. |
| **Interface** | Configured AI recognizes print and handwriting with editable, copyable or TXT results. Otherwise offer Settings. |
| **Interface** | History now shows version summaries, highlight tags, category cards and folded older versions. README uses tables and folded history. |

### 2026-10-25 · Notes, scanning and layout

**42 items · 5 groups**

This version has 42 updates covering notes, transfers, interface, smart entry and navigation.

| Group | Changes |
|---|---|
| **Notes** | After inserting text or images, switch to browsing and select for dragging or resizing. Tap handwriting to annotate over them. |
| **Notes** | Smart scan crops photos or chosen images to A4 proportions, enhances contrast and saves a note page. |
| **Notes** | Rename pages in the directory. Defaults use Note 1 / Note 2. |
| **Notes** | Export the current note as PNG or single-page PDF using its name. |
| **Notes** | Library cover grid supports name search, create, scan and import. Tap a cover to edit and return from the header. |
| **Notes** | Ballpoint, fountain pen and brush strokes retain individual widths and opacity. |
| **Notes** | Lasso strokes to move or delete together. Changing tools clears selection. |
| **Notes** | Open each notebook independently with its own pages, creation and deletion, removing combined subject tabs. |
| **Transfers** | One Export panel selects current/all and PNG/PDF. Export multiple PNGs or multipage PDFs together or per notebook. |
| **Transfers** | One Import action accepts multiple images and PDFs together, making independent notes page by page. |
| **Notes** | Moved to notebook → pages. Bottom tabs stay within the current notebook. Existing single pages migrate with data and cards intact. |
| **Transfers** | Select one, multiple or all pages in the current notebook. Images export by page and PDFs combined, per book or per page. |
| **Interface** | Friendlier time-based welcome and reassurance without final periods, replacing greeting commas with spaces. |
| **Notes** | Made notes a global library with home access. Subject-specific mistake annotations stay unchanged. |
| **Notes** | Upper-right notebook deletion asks for confirmation. Batch removal supports selected books or all. |
| **Interface** | Removed Independent module and duplicate Home from the notes bar. Match subject title font and weight. |
| **Notes** | Show Save until autosave changes it to Saved. Click or press Ctrl / ⌘ + S to save immediately. |
| **Interface** | Notes header matches home with seal, Four-Subject Notebook and Multipage · Handwriting · Scan · Export. |
| **Smart entry** | Optionally attach wrong work as text or image. AI identifies the failed step, obstacle, correction and prevention before the standard solution. Ordinary entry stays unchanged. |
| **Navigation** | Notebook links to four subjects and each subject bar links back to notes. |
| **Notes** | Click editor titles to rename with a nearby hint. Retain page bar rename. |
| **Interface** | Removed repeated view names from header. Separated filters from mistake creation. Templates gain chapter contents and two-column cards. Narrowed standards text. |
| **Smart entry** | Repair invalid JSON escapes including LaTeX backslashes. Regenerate once if output remains malformed. |
| **Notes** | Added sidebar thumbnails, duplicate, reorder and delete plus cover themes, line tool and lasso copy. |
| **Interface** | Unified four overviews with index, error causes, chapter index, recent activity and review method. Matched empty states and links. |
| **Notes** | Multipage scan workspace supports cropping, original/auto/enhanced/grayscale/monochrome filters, rotation, crop adjustment, continuous scanning and direct PDF after saving. |
| **Interface** | Renamed Scan A4 to Smart scan in pages, buttons, dialogs, note titles and export copy. |
| **Interface** | Reduced header to five actions, moved cover to page bar and made Smart scan primary. Desktop stays one line. |
| **Notes** | Rename or delete below each book. Rename opens prefilled without entering the editor. |
| **Notes** | Sidebar, tabs, page bar and export selector renumber after insertion, copying, moving, deletion or scanning. |
| **Notes** | Choose Swap and any two pages, even nonadjacent. Renumber while following the original active page. |
| **Interface** | Welcome and all four overviews open the library even when empty, without resuming the last editor. |
| **Notes** | Change covers directly in the library. Editor cover control still applies to the current book. |
| **Notes** | Removed the 20-page scan cutoff. Lists, numbers and PDFs follow actual counts. Release canvas memory after each exported page. |
| **Notes** | Import JPG / PNG covers with 3:4 crop, preview, removal and preset restore shared by library and editor. |
| **Interface** | Lock dialog backgrounds and scroll only bodies. Remove nested export scrolling and keep one vertical scrollbar. |
| **Notes** | Cover crop editor offers fill or fit, zoom, horizontal and vertical adjustments and dragging before applying and saving. |
| **Interface** | Two-column template index avoids isolated cards across ten chapters. Mobile dialogs use fullscreen flex with scrolling bodies and fixed actions. |
| **Interface** | Migrated economics from #/xifang to #/xijing for overview, mistakes, templates, bank and standards. Redirect old links. |
| **Notes** | Moved internal keys to xijing. Migrate old local data, JSON backups, sync and notebooks automatically and stop writing xifang. |
| **Interface** | Mobile editor uses a horizontal two-row toolbar and single scrolling header row to reveal the canvas sooner. |
| **Interface** | Welcome features now list Phone / Tablet / Desktop. |

### 2026-10-24 · IDs, paper and devices

**36 items · 8 groups**

This version has 36 updates covering AI models, image import, notes, questions and templates, import and backup, interface, screen support and numbering.

| Group | Changes |
|---|---|
| **AI models** | Supports OpenAI-compatible services, DeepSeek, Anthropic, Google Gemini, xAI Grok, Qwen, Moonshot Kimi and DeepSeek Harness, newest models first. |
| **AI models** | Smart entry generates exam solutions, analysis, answers, four template sections and variations. Missing required content blocks automatic filing. |
| **AI models** | Keep only conversational text generators. Remove unavailable models on provider response with restoration in Settings. |
| **Image import** | Phones support camera, gallery and WeChat-saved images with dedicated in-WeChat guidance. |
| **Notes** | Added subject notebooks with handwriting, highlighter, eraser, page management and image/PDF import. First PDF import needs network access for the parser. |
| **Notes** | Notes and mistake annotations gain 6 papers (white, ruled, grid, dotted, cream, kraft) and 8 colors (ink, red, orange, yellow, green, cyan, blue, purple). |
| **Notes** | Add typed or handwritten annotations under mistakes. Optionally save a note page with question, exam solution, analysis, answer, annotation and both timestamps. |
| **Notes** | Insert text with size and alignment or images on the current page. Drag in browse mode and double-click text to edit. |
| **Notes** | Grid and dot patterns tile across the whole page with greater contrast. |
| **Notes** | Disable selection, long-press copying and dragging on writing canvases to avoid stylus interruptions. Text inputs retain selection. |
| **Notes** | Thicker eraser with live size slider and range circle. Fixed tap erasing and enlarged mistake annotation eraser to about 18px. |
| **Notes** | Notebook pen maximum increased to 24 and default to 7. Mistake annotations gain fine, medium, bold and extra bold widths around 3–14px. |
| **Notes** | Eraser now matches its preview. Fixed excessive drag range and returning strokes after switching tools. Redraw at true width on release. |
| **Notes** | Composite each highlighter stroke once for even width and opacity without dark starts or joints. |
| **Notes** | Double-click or double-tap in browse mode to edit text, size and alignment, replace images or delete either object. |
| **Notes** | Select text or images to reveal a lower-right resize handle. Proportional scaling preserves image ratio and adjusts text size and width. |
| **Notes** | Selecting paper, pen, highlighter, color, width, eraser or eraser width activates handwriting automatically. |
| **Notes** | Constrain enlarged text and images within the page to keep resize handles reachable after moving or scaling. |
| **Notes** | Text boxes fit short content and wrap long content at page width without empty space. |
| **Notes** | Use rendered width for dragging enlarged text sideways. Separate font size from maximum width to allow further enlargement within the page. |
| **Notes** | Handles follow mouse or touch 1:1 using rendered text width or horizontal pointer distance for images. |
| **Notes** | Image frames fit original ratios without margins. Enlarge to full page and drag by actual displayed dimensions. |
| **Questions / templates** | Render questions, titles, four template sections, blocks and variations with Markdown + LaTeX. Converted all question and template math to LaTeX. Temml checked 3916 formulas. |
| **Import / backup** | Show current and incoming JSON counts before merge or replacement. Compare colliding IDs by content. Skip identical questions or offer renumbering by time added. |
| **Interface** | Icon controls for undo, redo and clear in notes and annotations retain tooltips and screen-reader labels. |
| **Interface** | Removed welcome’s decorative left line, keeping paper and upper-right radial glow. |
| **Interface** | Empty mistakes now offer Manual add and Smart entry. Templates, bank and overview share those actions. |
| **Screens** | Tablet reading uses 16px and line height 1.9. At 901–1080px in narrow landscape including OPPO Pad Mini hide breadcrumbs for tabs and search. |
| **Interface** | Removed CHANGELOG label and introductory text so history opens directly on recent changes. |
| **Interface** | Expanded history scrolls only the body without an extra dialog scrollbar. |
| **IDs** | Algebra now uses A-001, geometry G-001 and economics E-001. Analysis keeps M-001. Migrate old IDs by creation time on load. |
| **Screens** | Adapted 320–1920px with wrapping phone headers, fullscreen dialogs and contained table and math scrolling. Desktop body caps at 1280px. |
| **Screens** | Added iPhone Duo, iPad mini, HUAWEI Mate XT and OPPO Pad Mini layouts with two-column tablet home, compact landscape bar, safe areas and short landscape covers. No overflow at 360–1280px. |
| **Screens** | Flip covers use compact single columns at 300–430px, Fold inner screens two columns at 600–900px and TriFold wide layouts at 1000–1200px. Covers Z Fold8 / Flip8 / TriFold, Find N6, Magic V6 / V Flip2 and Xiaomi 18 Fold. |
| **Interface** | Settings uses gears in header and welcome footer. Footer adds Details and history. Removed duplicate dialog close and added Recent updates cards and grouped entries. |
| **Interface** | Removed duplicate Settings and sync and Theme from sidebar bottom in favor of upper-right icons. |

### 2026-10-23 · Initial release

**5 items · 5 groups**

This version has 5 updates covering launch, content, review, data and AI.

| Group | Changes |
|---|---|
| **Launch** | Four-Subject Notebook launched with advanced algebra, mathematical analysis, analytic geometry and Western economics. |
| **Content** | Added 118 solution templates and mistake IDs, dates, chapters, templates, difficulty and concepts. The bank expanded later. |
| **Review** | Mark individual questions mastered or unmastered, search, filter, export and import. |
| **Data** | Browser localStorage by default with optional local server.js for cross-device sync. |
| **AI** | Smart entry and queued autocomplete after entry. Closing the page defers the queue. |
</details>


## Privacy and limitations

- AI keys remain in the browser; when using your own local server, the supplied configuration is sent to that server. Direct AI calls from static pages depend on API CORS.
- Missing bank fields remain empty. The release record lists verification and relatedEntries as empty and analysis templateId as empty. The interface omits empty labels. Consult textbooks and standard solutions for full details.
- GitHub Pages loads and caches subjects in IndexedDB. See the relevant build artifacts and release notes for actual sizes. The offline single file retains standalone local mode.
- Model output can contain errors. Check the prompt, textbook and supporting theorems.
- This study aid cannot guarantee correct AI solutions or replace textbooks, teachers or exam requirements.

## Technical notes

- GitHub Pages hosts the frontend; the Pages build splits the bank by subject. The standalone offline build does not require the cloud.
- marked parses Markdown and Temml renders mathematics.
- Open the HTML directly without a frontend framework runtime.
- The optional local Node backend serves static files, state synchronization and an AI proxy.
- IndexedDB holds mistakes, notes and settings with a small localStorage mirror. It also caches bank shards. Use page export and import to transfer data.

## Source, builds and open source

The public repository <https://github.com/lanzaihua/lanzaihua.github.io> defaults to `main`. Browse, search and compare the runtime code directly. Because of the bank size, the Release supplies full buildable source. Actions publishes GitHub Pages from the main branch at <https://lanzaihua.github.io>. See [docs/PAGES-RECOVERY.md](docs/PAGES-RECOVERY.md) for recovery.

### Repository and license

- **License** — MIT permits study, modification, redistribution and further development. Retain the copyright and license notices in [LICENSE](LICENSE).
- **Source archive** — After release, download `source.zip` for `src/` including `src/data/`, `build.js`, `server.js`, `skills.js`, `tools/` and `Makefile`. Verify the same release’s `SHA256SUMS` with `sha256sum -c SHA256SUMS`. The [source.zip](https://github.com/lanzaihua/lanzaihua.github.io/releases/download/v2027.01.02/source.zip) snapshot matches that release tag.
- **Data and deployment** — Questions and templates live in `src/data/`. Serve exported pages on any static host without Node.
- **Issues and suggestions** — Open repository Issues. Pull requests must exclude personal mistakes, keys and unauthorized textbook scans.
- **Skills** — Four subject entry points are under [`skills/`](skills/). The full bundle is [`skills/skills-full.zip`](skills/skills-full.zip). Subject materials are for personal study only. Original publishers retain third-party textbook copyrights.
- **Contact** — <3554833568@qq.com>

### Source layout

| Path | Contents |
|---|---|
| `src/js/` | Bank, mistakes, templates, Markdown and math, AI, notes, exams, notifications and history |
| `src/styles.css` · `src/index.template.html` | Site styles and page template |
| `build.js` · `server.js` · `skills.js` | Build, LAN sync service and skills index |
| `tools/` | Bank QA, consistency, build and skill checks, 8-viewport interaction and performance tests, release and source packaging |
| `tests/` | Regressions for data protection, math, notifications, progress, interface, exams, storage fallback, bank splitting, IndexedDB fallback, deep links, review queue and API security |

The current repository includes src/data/. A clean checkout of main can build directly; a release archive is the snapshot of its own tag.

### Build and run locally

```bash
npm ci && npm test        # Install dependencies and run regressions
node build.js             # Generate dist/index.html
node build.js --pages     # Generate the GitHub Pages version
node server.js            # Local sync / AI proxy at http://127.0.0.1:4173 by default
node server.js --lan      # Access from a phone on the same LAN
```

Mistakes, templates, bank and notes remain available without AI.

### Repository languages and tools

GitHub language statistics count source files and exclude the generated single file from primary language detection.

- `index.html` is marked `linguist-generated=true` in `.gitattributes`. `src/index.template.html`, `src/js/` and `src/styles.css` still count toward HTML / JavaScript / CSS.
- `tools/audit_bank.py` audits the bank independently in Python. `tools/package-source.py` packages releases. `tools/check.sh` and `Makefile` offer the same local checks.
- `tools/check_repo_languages.js` verifies six source types and fails if statistics regress to HTML alone.

```bash
python tools/audit_bank.py --strict-difficulty   # Independent bank audit
node tools/check_repo_languages.js              # Language gate
python tools/package-source.py --all            # source.zip + static site zip + SHA256SUMS
bash tools/check.sh                             # Full checks
make check                                      # Same checks via Makefile
```

## Feedback

For layout, question, template or AI output problems, open a repository Issue or email <3554833568@qq.com>. You can also edit your own copy on the page.

---

<div align="center"><sub>Keep the problems you’ve tried. Get them right next time.</sub></div>

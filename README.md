# Java: Zero to Backend (course website)

A static, self-paced course site with 14 modules (Beginner, Intermediate, Expert) and the TaskBoard API capstone. Every exercise compiles and runs real Java 21 in the browser with [CheerpJ](https://cheerpj.com/). Hidden tests grade the exercises, hints lower the score, and learners who pass with 70% or more can download a PDF certificate with their name on it.

Licensed under the [MIT License](LICENSE).

## Run it locally

CheerpJ and ES modules need a web server, because they do not load over `file://`. The server must also answer HTTP Range requests, which CheerpJ uses to read `.jar` files. Python's built-in `http.server` does not, so use the included preview server, which also turns off caching and gzips text files the way GitHub Pages does:

```powershell
cd course-site
python dev/serve.py 8765
```

Then open http://localhost:8765/. GitHub Pages supports Range requests, so nothing extra is needed there.

## Deploy to GitHub Pages

1. Push the contents of `course-site/` to a repository, either at the root or in `docs/`.
2. In **Settings > Pages**, choose **Deploy from a branch** and pick that branch and folder.
3. `.nojekyll` is included, so Pages serves every file as written. `404.html` is the not-found page.

There is no build step. All paths are relative, so the site works under `https://<user>.github.io/<repo>/`.

## Structure

| Path | What it holds |
| --- | --- |
| `index.html`, `module.html?m=0..12`, `capstone.html`, `results.html`, `about.html`, `404.html` | Pages. Every page is at most two clicks from the home page. |
| `css/site.css` | Theme, palette tokens, high-contrast mode, motion rules |
| `vendor/w3.css` | W3.CSS 5.01 (base grid and utilities) |
| `js/course.js` | Course outline, grading weights and **media slots** |
| `js/content/mNN.js` | Lesson text, code samples, tasks, hints and quiz for each module |
| `js/store.js` | Progress, gating, scoring, retake (remediation) logic. Saved in `localStorage` |
| `js/java-runner.js` | CheerpJ wrapper. One Java runtime stays alive per page: javac is called as a library and each program runs in a fresh class loader, so a run takes well under a second after the first |
| `java/tools/` | `CourseRunner.java` and its prebuilt `course-runner.jar` (rebuild with `javac --release 21` and `jar` if you change it) |
| `js/exercise.js`, `js/quiz.js` | Editor, Run/Check, hint widget; quiz |
| `js/page-*.js` | One script per page |
| `js/certificate.js` | Canvas certificate, verification code, PDF export (jsPDF, loaded on demand) |
| `java/` | Starter code and hidden tests the browser compiles. `java/common/Check.java` is the test harness |
| `img/modules/` | Header illustrations as WebP in three sizes |
| `dev/` | Not used by the site: reference solutions, `verify.mjs`, the preview server and the CheerpJ spike page |

## Adding the missing media

Two pieces of media are still in production, so the site shows labeled placeholders. When they are ready, put the files in `media/` and set the paths in `js/course.js`:

```js
media: {
  introVideo: 'media/meet-java.mp4',          // Module 0 course introduction video
  introCaptions: 'media/meet-java.en.vtt',     // WebVTT captions (required for WCAG 1.2.2)
  introTranscript: 'media/meet-java-transcript.html',
  capstoneDeck: 'media/capstone-briefing.pdf', // optional full deck, linked under the slides
  capstoneSlides: [                            // shown inside the capstone briefing, in order
    { src: 'media/capstone-slide-1.webp', title: 'What you will build', text: 'Everything the slide says...' },
    { src: 'media/capstone-slide-2.webp', title: 'Project requirements', text: '...' },
  ],
},
```

Capstone slides are images (16:9, about 1600 x 900). Learners step through them with Previous and Next buttons above the endpoint summary, and the `text` of each slide is available under "Slide text" and to screen readers. With no slides listed, the capstone shows a labeled placeholder in the same spot.

Once `introVideo` is set, Module 0 asks learners to watch it (or open the transcript) before the lesson continues.

## Grading rules

* **Exercises:** an exercise counts only when every hidden test passes. It starts at 100. The first, second and third hints cost 10, 15 and 25 points, so each one costs more than the last.
* **Module score:** 70% exercises + 30% quiz (first submission counts).
* **Capstone:** best of 3 submissions, as the percentage of 21 hidden tests passed, minus capstone hints (3, 4, 5, 6, 7, 8, 9, 10 points in the order they are opened). Practice checks of the happy path are free and unlimited.
* **Final grade:** 60% average of Modules 0 to 12 + 40% capstone. 70% or more earns the certificate.
* **Below 70%:** the learner redoes every exercise, quiz or capstone that scored under 70 (the "challenging" items). On a retake, all modules are open, so they can go straight to those items.
* **Order:** a module unlocks only after the previous one is complete, and inside a module the lesson, exercises and quiz unlock in order.

## Accessibility

The site targets WCAG 2.2 AA. The bottom-left settings button (second in the tab order, after the skip link) pauses motion, turns on high contrast, hides decorative images and enlarges text. These settings follow `prefers-reduced-motion` and `prefers-contrast` by default.

Palette adjustments, with the measured contrast ratios:

| Role | Given | Used | Ratio |
| --- | --- | --- | --- |
| Page background | #30525C | #30525C | white text 8.44:1 |
| Muted text | #BFB9B5 | #D2CDC9 (lighter) | 5.35:1 on background |
| Headings | #DCAA89 | #DCAA89, large text only | 4.08:1 (needs 3:1) |
| Links | #DCAA89 | #F2C2A4 (lighter) | 5.24:1 |
| Primary buttons | #D6794D | #E08A5E (lighter) with dark text #14262B | 5.94:1 text; 3.20:1 against background |
| Accent buttons | #C35627 | #B34D21 (darker) with white text | 5.25:1 |
| Teal buttons | #4C848D | #3E6F77 (darker) with white text | 5.61:1 |
| Decorative lines | #4C848D | #4C848D | not text |

## Verifying the Java content

`dev/verify.mjs` compiles every starter, reference solution, hidden test and lesson sample with a local JDK (21 or newer, using `--release 21`), and checks that solutions pass and starters fail.

```powershell
node dev/verify.mjs
```

The last run passed 86 of 86 checks.

## Known limits

* Hidden tests run in the browser, so a determined learner can read them. The certificate code is a consistency check, not proof against tampering.
* CheerpJ cannot stop an infinite loop. After 25 seconds the page offers **Restart Java**, which reloads the page with the learner's code saved.
* CheerpJ is free for educational and personal use. Check [its licensing](https://cheerpj.com/licensing/) before any commercial use.

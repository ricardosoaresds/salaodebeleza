# The Black Salon

The Black Salon is a bilingual portfolio demo for a fictional natural hair studio. The original website was built in 2022 as a front-end learning project. This refresh keeps the original Git history and adds a responsive service catalog and browser-based appointment simulator.

**Every booking is a simulation.** The demo creates no real reservation, requests no personal information, and sends no notifications.

## Screenshots

| Desktop · Portuguese | Mobile · English |
| --- | --- |
| ![Desktop home page with a natural hair studio portrait and a demo booking link](docs/screenshots/desktop.jpg) | ![Mobile booking form with an English confirmation for a simulated appointment](docs/screenshots/booking-mobile.jpg) |

## Architecture

| File | Responsibility |
| --- | --- |
| `index.html` | Semantic landmarks, Portuguese default content, local assets and form controls |
| `style.css` | Responsive layout, editorial theme, contrast and keyboard focus |
| `main.js` | DOM events, language and form rendering, persistence and cancel actions |
| `booking.js` | Calendar bounds, opening hours, service durations, slot conflicts and stored record validation |
| `messages.js` | Portuguese and English labels, copy, image description and status messages |
| `scripts/build.js` | Copies the browser assets into an independently deployable `dist/` directory |

The app uses native JavaScript modules and browser APIs. Its runtime uses only the deployed static assets. The catalog stores service durations in minutes. Opening hours are Tuesday to Friday from 09:00 to 18:00 and Saturday from 09:00 to 16:00. The simulator uses the browser's local date and shows bookable start times within the next 30 days, including today when times remain.

When saving a simulation, the UI reloads persisted records and revalidates the selected slot. Each record contains a generated ID, service key, date and start minute. A versioned `localStorage` key keeps records after reload, and canceling frees the slot. The language preference uses a separate key.

## Run locally

Install Node.js 22 or later and Python 3. Clone the repository and check out the modernization branch while the pull request is under review.

```sh
git clone https://github.com/ricardosoaresds/salaodebeleza.git
cd salaodebeleza
git switch portfolio-refresh
npm ci
npm run build
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

On Windows, use `npm.cmd` if PowerShell blocks npm scripts and run `py -3 -m http.server 4173 --bind 127.0.0.1 --directory dist` for the last command. Open [the local demo](http://localhost:4173). Try switching languages, saving a simulation, reloading the page, and canceling the simulated booking.

## Tests

```sh
npm test
npx playwright install chromium
npm run test:browser
```

The Node test runner covers dates, opening hours, past slots, overlap, stored records and translation keys. Playwright builds and serves `dist/` before exercising persistence, conflict prevention, cancellation, language switching, keyboard navigation, mobile layout, local storage failure and an axe accessibility scan. On Windows, define `PLAYWRIGHT_PYTHON=py` in the terminal if the Python launcher is installed as `py`. On Linux, you can use an installed Chromium binary through `CHROMIUM_PATH`.

## Deploy

Run `npm run build` and publish the contents of `dist/` to a static HTTPS host. The same directory is uploaded as the `black-salon-static-demo` artifact by GitHub Actions after successful checks. For GitHub Pages, a separate publishing workflow can upload `dist/` as a Pages artifact and deploy it when publication is approved. Relative paths support hosting under a project subdirectory. The `.nojekyll` file allows direct branch-based static hosting if the build output is published to a dedicated Pages branch.

## Security, privacy and performance

- The HTML policy restricts scripts, styles and images to the same origin, and blocks form submission and base URL overrides. A deployment can additionally set security headers such as CSP `frame-ancestors` and `X-Content-Type-Options` at the host.
- Booking data is rendered through DOM APIs and text nodes. The simulator requests no name, phone number, email address, account or payment.
- System fonts and an optimized local WebP avoid third-party font, JavaScript and image requests. The main image declares its dimensions and loads with high priority.
- The refresh removes personal contact details, unverified testimonials, third-party widgets and unused legacy assets from the demo branch. Earlier commits preserve the original prototype.

## Known limitations

- Demo records are local to one browser profile and origin. There is no server, cross-device synchronization or real salon availability. Separate tabs can still race when saving at the same instant because local storage is not transactional.
- Dates use the browser's local timezone. The demo does not model time zones for salons, staff schedules, holidays, payments or notifications.
- JavaScript and local storage are needed to save simulations. Private browsing or browser settings can clear or block saved data.
- Automated Chromium and axe checks cover the tested paths. Other browsers, assistive technologies and real phones have not been tested.
- A public demo deployment is outside the scope of this branch refresh. The build artifact can be published independently.

## AI-assisted modernization

Ricardo Soares created the original 2022 learning project. In the 2026 refresh, Codex inspected the existing code and pull request, implemented the redesign, bilingual content, simulator and tests, and captured the screenshots from the working build. The editorial portrait was generated with AI for this fictional studio. The original commit history and existing review branch were retained for human review.

[20 technical interview questions and answers](docs/interview.md)

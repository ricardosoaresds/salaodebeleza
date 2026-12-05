# The Black Salon interview questions

1. **Why keep HTML, CSS and JavaScript?**

   A static catalog and browser-only simulator need few moving parts. Native modules separate the logic while the site remains deployable without a runtime backend.

2. **How did you preserve the original work?**

   The changes are a descendant commit on the existing portfolio branch. The 2022 files are accessible in earlier commits and the pull request targets the original default branch.

3. **What did you change in the old JavaScript?**

   The refresh removed Swiper and ScrollReveal alongside the testimonial carousel. The new script uses native events and browser controls; basic navigation uses anchors that work without JavaScript.

4. **Where do scheduling rules live?**

   The pure functions in `booking.js` define the booking window, working days, closing times, slot increments and conflict detection.

5. **Why store start times as minutes?**

   Integer arithmetic makes duration and overlap comparisons straightforward. The UI formats the integers as clock times.

6. **How do you detect an overlap?**

   Intervals overlap when each starts before the other ends. Strict inequalities allow two appointments to meet at the same boundary.

7. **How are past slots filtered?**

   The scheduler rejects dates outside the calendar window. For the current date, it also removes start times at or before the current local minute.

8. **Why parse dates at local noon?**

   A date input represents a calendar day. Local noon preserves that day for weekday checks and formatting without interpreting the input as midnight UTC.

9. **What happens when users save a simulation?**

   The handler rereads local storage, recomputes availability and saves only a valid choice. It then updates the available slots, status and list.

10. **How do you handle disabled storage?**

    Storage reads and writes are guarded. A failed save shows a localized error without adding a confirmed record to the list.

11. **Can two tabs create a conflicting simulation?**

    They can race between read and write. Storage events keep views synchronized after changes, while a production system would enforce booking constraints in a transactional backend.

12. **How do you signal this is a demo?**

    The landing page, booking section and confirmation use simulation language. The application saves only nonpersonal schedule metadata in the browser.

13. **How does language switching work?**

    Static elements and attributes use message keys. Switching updates those elements, dynamic form labels, document title, HTML language and saved preference.

14. **How are dates localized?**

    The confirmation list uses `Intl.DateTimeFormat` with the selected language. The native date input's UI follows the browser's settings.

15. **How do you prevent HTML injection in booking details?**

    Validated record data is rendered using `textContent` and DOM elements. The page's CSP limits script execution to same-origin assets.

16. **How did you improve keyboard accessibility?**

    The page provides a skip link, native inputs and buttons, visible focus and descriptive labels. Cancellation moves focus to the next available control.

17. **How did you reduce loading cost?**

    The site uses system fonts, no third-party runtime scripts and a compressed WebP served locally. The hero image declares dimensions to reserve its layout space.

18. **What is the difference between the unit and browser tests?**

    Unit tests check scheduling and parsing functions in isolation. Browser tests verify the built site's end-to-end interactions and run an automated accessibility scan.

19. **Why build a separate dist directory?**

    An explicit file list prevents source documentation, tests and Git files from entering the deployment. Relative asset paths keep the demo compatible with project subpaths.

20. **What would a production booking system require?**

    A backend with transactional overlap enforcement, business time zones and staff calendars. It would also need authentication or verification, privacy controls, notifications and operational monitoring.

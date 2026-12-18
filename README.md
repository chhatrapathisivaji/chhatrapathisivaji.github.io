# Chhatrapathi Sivaji Lakkimsetty

Personal portfolio for applied AI, agent evaluation, forecasting and software engineering. The site runs on static GitHub Pages with no build step. Open index.html to preview.

## Engineering examples

- [Release review](https://chhatrapathisivaji.github.io/#playground/evaluation) scores two synthetic traces against 12 paired checks. [Source and tests](engineering/evaluation) use the same grader as the site. Run `node --test engineering/evaluation/benchmark.test.js`.
- [Booking API](https://chhatrapathisivaji.github.io/#playground/api) simulates the HTTP contract of the [Java 21 Spring Boot service](engineering/reservations). Run `mvn -f engineering/reservations/pom.xml test` to exercise request handling and concurrent reservations.
- [IntelliQuest](https://github.com/ShaktidharK1997/IntelliQuest/pull/7) links to the merged profile backend contribution.

The six lab views run in the browser. The synthetic examples do not contain company data or call external models. Project metrics are separate from demo scores. The audio player uses two distinct recordings from the machine listening work.

## Updating content

- index.html contains the homepage, impact summary, current role, contact form and social links.
- script.js defines the experience timeline, expertise groups, project rendering and navigation.
- projects.js holds case studies, skill categories, featured order, public links and card summaries. Keep existing slugs for incoming links. Add each new slug to catalog and place a matching 760 x 390 WebP cover in assets/art.
- playground.js connects interactive examples to their technical views, the shared evaluation benchmark and the audio files in assets/audio.
- field.js renders the hero and handles animation, pause and reduced motion.
- styles.css includes responsive layouts and light and dark color tokens.
- assets contains local fonts and their licenses, Lucide license, social preview, covers and original report figures.

## Release checks

Open the homepage, #projects/all, #playground and a direct #project/ link on desktop and a phone. Check that all 15 case studies open. Search, filter and return to the library. Verify the current role, reported outcomes and contact links before release. The contact form uses Formspree with a native POST fallback. Only submit intentionally when testing against the real endpoint.

[Portfolio](https://chhatrapathisivaji.github.io/) · [GitHub](https://github.com/chhatrapathisivaji)

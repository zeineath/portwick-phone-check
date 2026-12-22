# PROTOTYPE, throwaway: browser limits on a real phone

QUESTION:   Which findings in "Phone browser limits" hold on the iPhone 16 (iOS 27.2.1), in a Safari tab and from the home screen, and do the settled controls and speed hold up?
PAGES:      `index.html` the checklist; `edges.html` edge swipes; `sound.html` sound after interruptions; `top.html` safe areas; `sail/` a 5-minute Voyage that saves and restores; `speed/` the 5-minute speed test.
RUN:        needs HTTPS for offline use, so it is served from GitHub Pages (repository `portwick-phone-check`). `python3 receive.py` on this computer collects the results over home Wi-Fi.
REUSED:     `sail/` is `prototype/screens` with the final Volley rule (charge is spent only on something in reach, and never by a cut-off touch), a real save, and no sinking. `speed/` is `storybook.html` from `prototype/look-on-phone`.
SHORTCUTS:  old Sunken drawings and names; no sound in the Voyage; three.js is not minified.

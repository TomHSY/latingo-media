# Remaining code changes

Live delivery is Google Drive + Gmail. Monday is the weekend top-3 podium story. Tuesday is the week carousel. Stories are CE SOIR (max 3) plus a closing story when more than three active events remain; Thursday adds the feed pack to the same email. Carousels exclude cancelled events. Stories may include them with an ANNULÉE mark.

## Still open

### Organizer `@`-tagging

`src/publisher/caption.ts` leaves a placeholder for a manual `@` next to each cited soirée. It does not read an organizer `ig_handle` from the events API or from the latingo-app playbook CSV.

### Reels

No video pipeline. IRL footage is published manually.

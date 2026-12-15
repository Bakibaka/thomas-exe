/* Copy this file to classified.local.js (same folder) and fill it in.
   classified.local.js is git-ignored, so it stays on your own computer.
   IMPORTANT: if you upload classified.local.js to a web server, anyone can read it.
   The lock in the app is a game, not real security. */
window.THOMAS_CLASSIFIED = {
  // Optional: your own access code. Generate the hash in the browser console:
  // let x=5381;for(const c of "YOURCODE")x=((x*33)^c.charCodeAt(0))>>>0;x.toString(36)
  // passwordHash: "…",
  files: {
    f1: { text: "Story behind the photo", photo: "assets/private/photo1.jpg" },
    f2: { text: "Inside joke #1\nInside joke #2" },
    f3: { text: "The full story of the incident." },
    f4: { text: "Exhibit B", photo: "assets/private/photo2.jpg" },
    f5: { text: "Whatever is in the zip." },
  },
};

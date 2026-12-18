const { pathname, search, hash } = window.location;

// Each entry loads its own global styles. Links between areas load a new document.
if (pathname === "/") {
  import("./landing/main.jsx");
} else if (/^\/privacy-policy\/?$/i.test(pathname)) {
  import("./landing/privacyMain.jsx");
} else if (/^\/connect\/?$/i.test(pathname)) {
  import("./connectMain.jsx");
} else if (/^\/automation(?:\/|$)/i.test(pathname)) {
  import("./automation.jsx");
} else {
  // Preserve bookmarks from before automation moved under /automation.
  const legacyPath = /^\/login\/?$/i.test(pathname) ? "" : pathname;
  window.location.replace(`/automation${legacyPath}${search}${hash}`);
}

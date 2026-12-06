const paths = {
  dashboard: "M3 3h7v7H3z M14 3h7v5h-7z M3 14h7v7H3z M14 12h7v9h-7z",
  patients: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
  plans: "M6 3h9l4 4v14H6z M14 3v5h5 M9 12h7 M9 16h7",
  schedule: "M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M8 15h3 M14 15h2",
  reminders: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4",
  logout: "M10 17l5-5-5-5 M15 12H3 M12 4h8v16h-8",
  menu: "M4 6h16 M4 12h16 M4 18h16",
  close: "m6 6 12 12 M18 6 6 18",
  chevron: "m9 6 6 6-6 6",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  back: "M19 12H5m6-6-6 6 6 6",
  search: "M16 16l4 4 M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0",
  upload: "M12 16V3 m-5 5 5-5 5 5 M4 15v5h16v-5",
  check: "m5 12 4 4L19 6",
  message: "M4 4h16v13H9l-5 4z M8 9h8 M8 13h5",
  refresh: "M20 11a8 8 0 0 0-14-5L4 8 m0-5v5h5 M4 13a8 8 0 0 0 14 5l2-2 m0 5v-5h-5",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 7v5l3 2",
  eye: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  eyeOff: "m3 3 18 18 M9 6.4c1-.3 2-.4 3-.4 6.5 0 10 6 10 6a17 17 0 0 1-3 3.5 M6 7.6A15 15 0 0 0 2 12s3.5 6 10 6a11 11 0 0 0 4-.7",
};

export default function AppIcon({ name, className }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={paths[name]} />
    </svg>
  );
}

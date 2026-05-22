# Build resources

Files in this folder are picked up by `electron-builder` at packaging
time. Right now there's exactly one:

- `icon.png` — 1024×1024 application icon. Used to derive Windows
  `.ico` and macOS `.icns` automatically; also used as-is on Linux.

The committed `icon.png` was generated procedurally by
`scripts/gen-placeholder-icon.mjs` (sand background, dark "Q" — the
same visual idiom as the Library header logo). Replace it with your
own 1024×1024 PNG to ship a custom icon — no other steps needed,
electron-builder will regenerate platform-specific formats on the
next `npm run dist` / `npm run dist:win`.

To regenerate the placeholder (e.g. after tweaking the script):

    node scripts/gen-placeholder-icon.mjs

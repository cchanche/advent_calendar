# YouTube and Spotify links

In each nonempty `discovery` in `src/content/edition.json`, replace `listeningUrl`
with `sources`. Include either platform or both (omit unused keys):

```json
"sources": {
  "youtube": "https://www.youtube.com/watch?v=VIDEO_ID",
  "spotify": "https://open.spotify.com/track/TRACK_ID"
}
```

The IDs above are placeholders. Copy the actual link for the intended recording.
Each supplied platform appears as its own icon, with a 48 × 48 CSS-pixel tap target
and a platform-specific accessible label, available from either inside panel.

## Prepare the links

- **YouTube:** open the intended video → **Share → Copy link**. Use
  `https://www.youtube.com/watch?v=VIDEO_ID` or `https://youtu.be/VIDEO_ID`.
  Playlists use `https://www.youtube.com/playlist?list=PLAYLIST_ID`.
  A playlist attached to a video uses `watch?v=VIDEO_ID&list=PLAYLIST_ID`.
  Preserve `t=90` (90 seconds) if a specific start time is intentional.
- **Spotify:** open the track, album or playlist → **… → Share → Copy link**.
  Use `https://open.spotify.com/track/TRACK_ID`,
  `https://open.spotify.com/album/ALBUM_ID`, or
  `https://open.spotify.com/playlist/PLAYLIST_ID`.
  If sharing produces a `spotify.link` short URL, open it in your browser and copy
  the resolved `open.spotify.com` content address instead.
- Optional share-attribution parameters such as `si` can be removed. Preserve
  content selectors such as YouTube's `v` and `list`, and any intentional timestamp.
  In JSON, use ordinary `&`, not HTML's `&amp;`.
- Link to the specific content rather than search results, an embed/player URL or
  a third-party redirect. Follow each changed destination before publication to
  confirm it is the intended recording/version and available to the recipient.

## Native-app opening

The icons are ordinary, direct HTTPS anchors, followed in the same browsing context
on the user's tap. There is no JavaScript redirect, popup, delayed navigation or autoplay.
This allows iOS Universal Links / Android App Links to hand off to the installed
platform app, while retaining a working web destination when it is unavailable.

**A website cannot guarantee that the native app opens.** The installed app's link
associations, OS/browser, prior user choices and in-app browsers control the handoff.
The service may show its website with an **Open in app** action instead. Opening the
selection also does not guarantee immediate playback (login/subscription may apply).

Do not use `spotify:`, `youtube:`, `vnd.youtube:` or Android `intent:` links in edition
content. Those are platform-specific and do not provide the same portable web fallback.
Our static site cannot reliably detect whether those apps are installed.

References: [Apple Universal Links](https://developer.apple.com/library/archive/documentation/General/Conceptual/AppSearch/UniversalLinks.html)
and [Spotify content linking](https://developer.spotify.com/documentation/ios/tutorials/content-linking).

## Validation and migration

Run `vp build` using the README's pinned Node setup. A present `sources` object must
contain at least one nonblank URL. YouTube accepts HTTPS on `youtube.com`,
`www.youtube.com`, `m.youtube.com`, `music.youtube.com` and `youtu.be`; Spotify accepts
`open.spotify.com`. Credentials, custom ports, unrelated hosts and unknown keys are
rejected. Validation checks URL structure/platform, not remote availability or matching
recordings. Keep the same edition ID, dates and schema version 1.

`listeningUrl` is no longer supported: validation rejects it as an unknown field,
even when `sources` is also present. Every nonempty discovery requires `sources`.
The owner supplied one YouTube/Spotify pair to use as placeholders for all four
currently nonempty dates (December 1, 3, 4 and 5). Their exact links, including `si`,
are retained. Replace these placeholders per selection when curating the edition.

### What does `si` mean?

On these YouTube and Spotify share links, `si` is a share-attribution identifier,
not the video or track ID. It lets the service associate opens with a shared link
for measurement and potentially sharing/social features. The exact information
associated with an opaque identifier is not a public stable contract; do not
assume it is simply an encoded username or a playback setting.

For these ordinary video/track links, removing `si` preserves the destination and
does not disable native-app link handling. It is optional for this calendar. Keep
functional parameters such as YouTube's `v`, `list` and intentional `t` values.

## Implementation verification — 2026-11-30

- Node 24.22.3: full unit/integration suite passed (753 tests / 28 files), followed
  by four additional two-platform readiness cases; the affected readiness file
  passed all 102 tests. Production build passed (54 modules).
- Separate headless Chromium 159.0.8154.6 session on the owner's existing Vite server,
  using intercepted synthetic edition data: 375 × 667 and 667 × 375 CSS pixels, DPR 2,
  touch emulation and reduced motion. Pickup/unwrap/open, both inside panels, long-note
  scrolling, orientation change, two reachable 48 × 48 source links, no horizontal
  page overflow and direct touch-link defaults passed. Console: zero errors/warnings.
  Service navigation was intercepted after observing the native link default; this
  does not verify remote content availability or physical Safari/app handoff.
- Initial harness attempts needed a visible pickup point rather than the overlapping
  sleeve's center; the first immediate post-swipe tap was not observed. After waiting
  for active decoration and using fresh taps, both links passed. These were harness
  retries, not proof that every timing or physical-device case passes.
- That first iteration preserved the owner-edited edition. The subsequent owner-requested
  migration replaces all four old URLs with the supplied two-platform placeholder pair
  and removes legacy runtime support; source-only fixtures and rejection tests cover it.

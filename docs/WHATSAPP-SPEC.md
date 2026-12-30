# WhatsApp for iPhone, dark: measurements
Points at 402 x 874 (iPhone 17). Measured from published images, not from an iPhone in hand, so expect about 1 to 2pt of error.

## Sources
1. **Dark chat, Liquid Glass:** WABetaInfo, June 2026, `whatsapp-is-rolling-out-liquid-glass-for-the-chat-interface-on-ios`. The main reference. The phone in it is 430pt wide (its Dynamic Island measures 125pt).
2. **Message bar with camera and mic:** WABetaInfo, September 2026, `whatsapp-is-widely-rolling-out-the-full-liquid-glass-experience`.
3. **File bubble, incoming bubble colour, app green:** Leishemba's own WhatsApp on Android, December 2026. Private, not in the repo.
4. **Tab bar, dark sheet, keyboard:** WABetaInfo, September 2025, `liquid-glass-interface-for-whatsapp-on-ios-26-is-under-development-for-a-modern-design-update`.
5. **Chats header and rows, dark:** 9to5Mac, May 2026, `whatsapp-finally-starts-rolling-out-liquid-glass-more-broadly-on-ios`.

The images are not copied into the repo or shown on the site.

## Colour
Source 1 stores iPhone colours in Display P3 without a profile. Proof: its send button reads `#63BF75`, which converts to `#35C26D`, close to the `#21C063` on Leishemba's phone. So its colours are converted from P3 to sRGB.

| Part | Value | From |
|---|---|---|
| Chat background | `#0A0A0A` | 1 and 3 agree |
| Outgoing bubble | `#104D36` | 1, converted. Android shows a brighter `#156F49` |
| Incoming bubble | `#242626` | 3 (`#242625`) |
| Notice and date chip | `#171717` | 1 |
| Glass buttons, message field | `#1D1D1D`, hairline white 13% | 1 |
| Green | `#21C063` | 3 |
| Panel inside a file bubble | `#333535` | 3 reads `#3C3C3A`; darkened so the grey size line passes contrast |
| PDF page | `#D50033` | 3 |

## Size
| Part | Measured | Used |
|---|---|---|
| Back button | 43.4 | 44 |
| Video and call capsule | 100 x 44 | 100 x 44 |
| Top bar side margin | 18.5 | 18 |
| Avatar | 39.6 | 40 |
| Name / line under it | about 16 semibold / 13 | 16 / 13 |
| Plus, field, camera, mic height | 40 | 40 (44 tap area) |
| Message bar side margin | 14 | 14 |
| Message bar to screen bottom | 41 | 41 |
| Bubble side margin | 15, tail 5.5 further | 15, tail 6 |
| Gap in a run of bubbles | about 4 | 3 |
| Notice width / text | 328 of 430 / 13 on 16 | 84% / 13 on 18 |
| Date chip | 96 x 18 | 96 x 20 |

The bubble text in source 1 is about 14.5pt, so that phone uses a smaller text setting. The prototype uses the iOS default of 17.

## Chats list, sheet and keyboard
| Part | Measured | Used |
|---|---|---|
| Round header buttons, side margin, gap | 44 / 20 / 12 | same |
| Avatar, text start | 56 / 88 | 56 / 88 |
| Tab bar | 60 high, 18 from sides and bottom | same |
| Selected tab | lighter pill, filled icon | same |
| Number keys | `#434343`, 6 apart, radius about 9 | `#434346`, 6, 9 |

## Not seen on an iPhone, so still a guess
Photo and file bubbles, read (blue) ticks, linked devices, two-step PIN, the privacy page and WhatsApp's alerts. These use standard iOS parts: grouped lists, alerts and sheets. The check sheet and both checklists are new, so there is nothing to match.

# Pollan Academy – picture guide

Everything lives in the `img/` folder. The pages reference these files by name, so the easiest rule is: **keep the same file name when you swap a picture.**

## The easy way
Send the new photo to Claude and say which spot it is for. Claude will resize it, make all the sizes, and put it in place.

## Doing it yourself
1. Pick a sharp, bright photo. Landscape (wider than tall) works best; keep faces away from the very edges.
2. Make it the **same shape** as the file you replace (see the table below).
3. Save each size twice: a `.webp` and an `.avif` (the AVIF is a smaller copy for modern browsers). Free tools: https://squoosh.app (drag the photo in, pick WebP quality ~78 or AVIF quality ~50, set the width, download). Or with the `sharp` tool: `sharp -i photo.jpg -o out.webp resize 1000`.
4. Copy the files into `img/` with the exact same names, replacing the old ones.

If you use a different file name, a page must be edited too – ask Claude.

## Replacing a placeholder
Spots without a real photo show a green "photo here" box. To fill one, send Claude the photo and the spot (or the box's label). Use a normal `.webp` at about 1000 px wide, plus 480 px for phones.

## Replacing a share image (the preview on Facebook / Zalo / Google)
Files `og-home.jpg`, `og-about.jpg`, `og-programmes.jpg`, `og-admissions.jpg`, `og-news.jpg`, `og-contact.jpg`. Each must be exactly **1200 × 630 px**, JPEG, ideally under 150 KB, with the page name readable and a safe margin around the text. Keep the same name. Social sites remember old previews for a while – it can take days to update (Facebook's "Sharing Debugger" can refresh it).

## Every image file
**Real photos** (children in class; sizes are widths in px)
| Photo | Files | Shape |
|---|---|---|
| Group with paper bats, fruit wall (`hero`) | `hero-480 / 800 / 1400` in `.webp` and `.avif` | 3:2 |
| Teacher with students (`teacher`) | `teacher-480 / 600 / 1000` | 4:3 |
| Group in front of food wall (`wall`) | `wall-480 / 600 / 1000` | 4:3 |
| Halloween group (`halloween`) | `halloween-480 / 800 / 1400` | 16:9 |

Note: `hero-480.webp`, `teacher-480.webp`, `wall-480.webp`, `halloween-480.webp` and all `.avif` files are the new extra sizes. The older `.webp` files (800, 600, 1000, 1400) were already there.

**Logo and icons**
- `logo-mark-128.png` – penguin logo, 128 × 128
- `apple-touch-icon-180.png` – icon when saved to an iPhone home screen, 180 × 180
- `game-farm.svg`, `game-aquarium.svg`, `game-lan-sau.svg`, `game-ben-nang.svg` – the four games' pixel-art icons (menu, home page cards, browser tab), 32 × 32 grid: show them at 32, 64, 96… px so they stay sharp
- `aquarium-icon-180.png` – the aquarium icon when saved to a phone home screen, 180 × 180
- `icon-512.png` – large app icon, 512 × 512
- `../favicon.png` – browser tab icon (unchanged)

**Share images** (1200 × 630): the six `og-*.jpg` files above – one per page.

**Older files** (used by the old site, portal and farm game; leave them alone): `og-image.png`, `og-farm.jpg`, `og-aquarium-2.jpg`, `farm-icon-192.png`, `farm-icon-512.png`.

Where each is used: the home page and other pages reference the photos; each page's share preview uses its own `og-*.jpg`; phones and browsers use the icons.

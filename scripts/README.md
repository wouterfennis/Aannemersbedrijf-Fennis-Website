# Image scripts

Photos straight from a phone or camera carry metadata that is not meant for publication: GPS
location, the date taken, the device, and sometimes an author or editing software. GitHub Pages
serves **every** file in this repository, including images no page links to, so every image under
`assets/images` must be clean.

The scripts use [sharp](https://sharp.pixelplumbing.com/) and are the same as the ones in the blog
repository (`.claude/scripts/`). Install once with `npm install` (Node version in `.nvmrc`).

| Command                    | What it does                                                                                       |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| `npm run check:images`     | Fails when an image contains EXIF, XMP or IPTC data. Runs in CI on every pull request.             |
| `npm run images:strip`     | Removes that metadata in place from the flagged images, then checks them again.                    |
| `npm run images:optimize`  | Converts PNG/JPEG over 300 KB to WebP (max 1920 px wide) and updates the references in the site.  |
| `npm test`                 | Tests for `image-metadata.mjs`, with fixtures generated on the fly.                                |

Pass file paths after `--` to limit a command to those images, for example
`npm run images:strip -- assets/images/kozijn/nieuw.jpg`.

## Adding a photo

1. Put it in `assets/images/<project>/` with a descriptive file name.
2. `npm run images:strip` and `npm run images:optimize`.
3. `npm run check:images` must print `OK`.
4. Look at the photo itself: no script can see a house number, street name, licence plate, readable
   document or screen, or the face of a client or neighbour. Crop or blur those before committing.

## Details

- **What counts as private**: EXIF (GPS, device, date taken), XMP (which can hold a copy of the
  same EXIF fields, author and software) and IPTC (captions, keywords, author). The ICC colour profile
  stays, because dropping it can change the colours and it says nothing about who or where.
- **Stripping re-encodes** the image in its own format (JPEG quality 90, mozjpeg). `rotate()` first
  applies the EXIF orientation, so a portrait photo stays upright once that tag is gone. Images
  without private metadata are never touched.
- **Optimising** keeps images used as a social preview (`og:image`, `twitter:image`, JSON-LD
  `image`/`logo`) as JPEG, because not every social network renders WebP previews. It also keeps the
  original when the new file would not be at least 10% smaller, so a well-compressed JPEG is not
  re-encoded for nothing. References are updated in the root `*.html`, `*.webmanifest`, `*.txt` and
  `*.xml` files and in `css/` and `js/`.
- **Git history**: removing metadata now does not remove it from old commits.

This replaces `Remove-ImageMetadata.ps1`, which cut EXIF/APP13 bytes out without re-encoding but
did not look at XMP. That gap left the capture date in `rolf-fennis-directeur-portret.jpg`.

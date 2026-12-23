import fs from 'node:fs'
import path from 'node:path'

import { Resvg } from '@resvg/resvg-js'

// PNG widths in pixels to export for each SVG in branding/svg
const iconSizes = [256, 512, 1024, 2048]
const horizontalSizes = [700, 1400, 2800]
const stackedSizes = [512, 1024, 2048]
const exportSizes: Record<string, number[]> = {
  'apollo-logo': iconSizes,
  'apollo-logo-black': iconSizes,
  'apollo-logo-light': iconSizes,
  'apollo-logo-small': [16, 32, 48],
  'apollo-logo-horizontal': horizontalSizes,
  'apollo-logo-horizontal-black': horizontalSizes,
  'apollo-logo-horizontal-light': horizontalSizes,
  'apollo-logo-stacked': stackedSizes,
  'apollo-logo-stacked-black': stackedSizes,
  'apollo-logo-stacked-light': stackedSizes,
}

const brandingDir = path.join(import.meta.dirname, '..', 'branding')
const svgDir = path.join(brandingDir, 'svg')
const pngDir = path.join(brandingDir, 'png')
const websiteStaticDir = path.join(
  import.meta.dirname,
  '..',
  'packages',
  'website',
  'static',
)

// Pack PNGs into an ICO file: a 6-byte header, a 16-byte directory entry for
// each image, then the images themselves
function createIco(images: { size: number; png: Buffer }[]) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(1, 2) // Type: icon
  header.writeUInt16LE(images.length, 4)
  let offset = header.length + images.length * 16
  const entries = images.map(({ png, size }) => {
    const entry = Buffer.alloc(16)
    entry.writeUInt8(size, 0) // Width
    entry.writeUInt8(size, 1) // Height
    entry.writeUInt16LE(1, 4) // Color planes
    entry.writeUInt16LE(32, 6) // Bits per pixel
    entry.writeUInt32LE(png.length, 8)
    entry.writeUInt32LE(offset, 12)
    offset += png.length
    return entry
  })
  return Buffer.concat([header, ...entries, ...images.map(({ png }) => png)])
}

for (const file of fs.readdirSync(svgDir)) {
  const { ext, name } = path.parse(file)
  if (ext === '.svg' && !(name in exportSizes)) {
    throw new Error(`No export sizes set for ${file}`)
  }
}

fs.mkdirSync(pngDir, { recursive: true })
for (const [name, sizes] of Object.entries(exportSizes)) {
  const svg = fs.readFileSync(path.join(svgDir, `${name}.svg`), 'utf8')
  for (const size of sizes) {
    const png = new Resvg(svg, { fitTo: { mode: 'width', value: size } })
      .render()
      .asPng()
    const fileName = `${name}-${size}.png`
    fs.writeFileSync(path.join(pngDir, fileName), png)
    process.stdout.write(`Exported ${fileName}\n`)
  }
}

// Website icons, linked from packages/website/docusaurus.config.ts
function writeWebsiteIcon(fileName: string, contents: string | Buffer) {
  fs.writeFileSync(path.join(websiteStaticDir, fileName), contents)
  process.stdout.write(`Exported ${fileName}\n`)
}

writeWebsiteIcon(
  'favicon.ico',
  createIco(
    [16, 32, 48].map((size) => ({
      size,
      png: fs.readFileSync(path.join(pngDir, `apollo-logo-small-${size}.png`)),
    })),
  ),
)
writeWebsiteIcon(
  'icon.svg',
  fs.readFileSync(path.join(svgDir, 'apollo-logo-small.svg'), 'utf8'),
)

// iOS shows transparency as black, so this one has a white background. The
// larger viewBox leaves 20px of padding on each side of the logo.
const touchIconSvg = fs
  .readFileSync(path.join(svgDir, 'apollo-logo.svg'), 'utf8')
  .replace('viewBox="0 0 856 856"', 'viewBox="-58 -58 972 972"')
if (!touchIconSvg.includes('viewBox="-58 -58 972 972"')) {
  throw new Error('The apollo-logo.svg viewBox changed, update the touch icon')
}
writeWebsiteIcon(
  'apple-touch-icon.png',
  new Resvg(touchIconSvg, {
    background: '#fff',
    fitTo: { mode: 'width', value: 180 },
  })
    .render()
    .asPng(),
)

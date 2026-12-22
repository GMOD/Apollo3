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

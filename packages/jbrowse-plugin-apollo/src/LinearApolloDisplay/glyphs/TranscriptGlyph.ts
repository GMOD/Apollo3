import type { AnnotationFeature } from '@apollo-annotation/mst'
import type { MenuItem } from '@jbrowse/core/ui'
import {
  type AbstractSessionModel,
  isSessionModelWithWidgets,
} from '@jbrowse/core/util'
import type { ContentBlock } from '@jbrowse/core/util/blockTypes'

import {
  AddCodingSequence,
  DuplicateTranscript,
  MergeTranscripts,
} from '../../components'
import {
  getFeaturePx,
  isCDSFeature,
  isExonFeature,
  isSelectedFeature,
} from '../../util/glyphUtils'
import type { LinearApolloDisplay } from '../stateModel'

import { boxGlyph } from './BoxGlyph'
import type { Glyph, LayoutRow, OverlayType } from './Glyph'
import { drawOverlayBox, getFeatureBox } from './util'

function* range(start: number, stop: number, step = 1): Generator<number> {
  if (start === stop) {
    return
  }
  if (start < stop) {
    for (let i = start; i < stop; i += step) {
      yield i
    }
    return
  }
  for (let i = start; i > stop; i -= step) {
    yield i
  }
}

function drawTranscriptLine(
  display: LinearApolloDisplay,
  ctx: CanvasRenderingContext2D,
  transcript: AnnotationFeature,
  row: number,
  block: ContentBlock,
) {
  const { apolloRowHeight, theme } = display
  const { reversed } = block
  const { startPx: left, widthPx: width } = getFeaturePx(
    display,
    transcript,
    block,
  )
  // Offset by half a pixel so the 1px line covers one pixel row instead of
  // being split across two
  const top = Math.round(apolloRowHeight / 2) + row * apolloRowHeight + 0.5
  ctx.strokeStyle = theme.palette.text.primary
  ctx.lineWidth = 1
  const { strand = 1 } = transcript
  ctx.beginPath()
  // If view is reversed, draw forward as reverse and vice versa
  const effectiveStrand = strand * (reversed ? -1 : 1)
  // Draw the transcript line, and extend it out a bit on the 3` end
  let lineStart = left - (effectiveStrand === -1 ? 5 : 0)
  let lineEnd = left + width + (effectiveStrand === -1 ? 0 : 5)
  // Limit the transcript line to the width of the canvas to avoid drawing
  // too many arrows
  lineStart = Math.max(lineStart, 0)
  lineEnd = Math.min(lineEnd, display.lgv.dynamicBlocks.totalWidthPx)
  ctx.moveTo(lineStart, top)
  ctx.lineTo(lineEnd, top)
  // Now to draw arrows every 20 pixels along the line
  // Make the arrow range a bit shorter to avoid an arrow hanging off the 5` end
  const arrowsStart = lineStart + (effectiveStrand === -1 ? 0 : 3)
  const arrowsEnd = lineEnd - (effectiveStrand === -1 ? 3 : 0)
  // Offset determines if the arrows face left or right
  const offset = effectiveStrand === -1 ? 3 : -3
  const arrowRange =
    effectiveStrand === -1
      ? range(arrowsStart, arrowsEnd, 20)
      : range(arrowsEnd, arrowsStart, 20)
  for (const arrowLocation of arrowRange) {
    // Also offset arrows by half a pixel horizontally so their diagonals pass
    // through pixel centers like the line does
    const arrowX = arrowLocation + 0.5
    ctx.moveTo(arrowX + offset, top + offset)
    ctx.lineTo(arrowX, top)
    ctx.lineTo(arrowX + offset, top - offset)
  }
  ctx.stroke()
}

function getExonChildren(
  display: LinearApolloDisplay,
  transcript: AnnotationFeature,
): AnnotationFeature[] {
  const { children } = transcript
  if (!children) {
    return []
  }
  const { session } = display
  return [...children.values()].filter((child) => isExonFeature(child, session))
}

function getNonExonChildren(
  display: LinearApolloDisplay,
  transcript: AnnotationFeature,
): AnnotationFeature[] {
  const { children } = transcript
  if (!children) {
    return []
  }
  const { session } = display
  return [...children.values()].filter(
    (child) => !isExonFeature(child, session),
  )
}

function getRowCount(display: LinearApolloDisplay, feature: AnnotationFeature) {
  return (
    display.featureRowCounts.get(feature._id) ??
    getLayout(display, feature).byRow.length
  )
}

function draw(
  display: LinearApolloDisplay,
  ctx: CanvasRenderingContext2D,
  transcript: AnnotationFeature,
  row: number,
  rowInFeature: number,
  block: ContentBlock,
) {
  drawTranscriptLine(display, ctx, transcript, row, block)
  const { selectedFeature } = display
  if (isSelectedFeature(transcript, selectedFeature)) {
    drawOverlay(display, ctx, transcript, row, block, 'select')
  }
}

function drawOverlay(
  display: LinearApolloDisplay,
  overlayCtx: CanvasRenderingContext2D,
  transcript: AnnotationFeature,
  row: number,
  block: ContentBlock,
  overlayType: OverlayType,
) {
  const { apolloRowHeight } = display
  const [top, left, width] = getFeatureBox(display, transcript, row, block)
  const height = apolloRowHeight * getRowCount(display, transcript)
  drawOverlayBox(
    display,
    overlayCtx,
    left,
    top,
    width,
    height,
    transcript,
    overlayType,
  )
}

function getLayout(display: LinearApolloDisplay, feature: AnnotationFeature) {
  const layout = {
    byFeature: new Map([[feature._id, 0]]),
    byRow: [[{ feature, rowInFeature: 0 }]],
    min: feature.min,
    max: feature.max,
  }
  const { children } = feature
  if (!children) {
    return layout
  }
  layout.byRow = []
  const exons = getExonChildren(display, feature)
  const nonExonChildren = getNonExonChildren(display, feature)
  layout.byFeature.set(feature._id, 0)
  // Usually non-coding (no CDS) transcript
  if (nonExonChildren.length === 0) {
    const row: LayoutRow = []
    row.push({ feature, rowInFeature: 0 })
    for (const exon of exons) {
      row.push({ feature: exon, rowInFeature: 0 })
      layout.byFeature.set(exon._id, 0)
    }
    layout.byRow.push(row)
    return layout
  }
  // eslint-disable-next-line @typescript-eslint/unbound-method
  const { getGlyph, session } = display
  let extraOffset = 0
  for (const [idx, child] of nonExonChildren.entries()) {
    const row: LayoutRow = []
    row.push({ feature, rowInFeature: idx + extraOffset })
    if (isCDSFeature(child, session)) {
      for (const exon of exons) {
        row.push({ feature: exon, rowInFeature: extraOffset })
        layout.byFeature.set(exon._id, extraOffset)
      }
      row.push({ feature: child, rowInFeature: extraOffset })
      layout.byFeature.set(child._id, extraOffset)
    } else {
      const glyph = getGlyph(child)
      const rowCount = glyph.getLayout(display, child).byRow.length
      for (let i = 0; i < rowCount; i++) {
        row.push({ feature: child, rowInFeature: i })
        layout.byFeature.set(child._id, i)
      }
      extraOffset += rowCount - 1
    }
    layout.byRow.push(row)
  }
  return layout
}

function getContextMenuItems(
  display: LinearApolloDisplay,
  transcript: AnnotationFeature,
): MenuItem[] {
  const { changeManager, regions, selectedFeature, session } = display
  const [region] = regions
  const currentAssemblyId = display.getAssemblyId(region.assemblyName) as string
  const menuItems: MenuItem[] = []
  if (isSessionModelWithWidgets(session)) {
    menuItems.splice(1, 0, {
      label: 'Open transcript editor',
      onClick: () => {
        const apolloTranscriptWidget = session.addWidget(
          'ApolloTranscriptDetails',
          'apolloTranscriptDetails',
          {
            feature: transcript,
            assembly: currentAssemblyId,
            changeManager,
            refName: region.refName,
          },
        )
        session.showWidget(apolloTranscriptWidget)
      },
    })
  }
  menuItems.push(
    {
      label: 'Merge transcript',
      onClick: () => {
        ;(session as unknown as AbstractSessionModel).queueDialog(
          (doneCallback) => [
            MergeTranscripts,
            {
              session,
              handleClose: () => {
                doneCallback()
              },
              changeManager,
              sourceFeature: transcript,
              sourceAssemblyId: currentAssemblyId,
              selectedFeature,
              setSelectedFeature: (feature?: AnnotationFeature) => {
                display.setSelectedFeature(feature)
              },
            },
          ],
        )
      },
    },
    {
      label: 'Duplicate feature',
      onClick: () => {
        ;(session as unknown as AbstractSessionModel).queueDialog(
          (doneCallback) => [
            DuplicateTranscript,
            {
              session,
              handleClose: () => {
                doneCallback()
              },
              changeManager,
              sourceFeature: transcript,
              sourceAssemblyId: currentAssemblyId,
              selectedFeature,
              setSelectedFeature: (feature?: AnnotationFeature) => {
                display.setSelectedFeature(feature)
              },
            },
          ],
        )
      },
    },
  )
  const { children } = transcript
  if (!children) {
    return []
  }
  const cdsChildren = [...children.values()].filter((child) =>
    isCDSFeature(child, session),
  )
  if (cdsChildren.length === 0) {
    menuItems.push({
      label: 'Add coding sequence',
      onClick: () => {
        ;(session as unknown as AbstractSessionModel).queueDialog(
          (doneCallback) => [
            AddCodingSequence,
            {
              session,
              handleClose: () => {
                doneCallback()
              },
              changeManager,
              sourceFeature: transcript,
              sourceAssemblyId: currentAssemblyId,
              refName: region.refName,
            },
          ],
        )
      },
    })
  }
  return menuItems
}

// False positive here, none of these functions use "this"
/* eslint-disable @typescript-eslint/unbound-method */
const { drawDragPreview } = boxGlyph
/* eslint-enable @typescript-eslint/unbound-method */

export const transcriptGlyph: Glyph = {
  draw,
  drawDragPreview,
  drawOverlay,
  getContextMenuItems,
  getLayout,
  isDraggable: false,
}

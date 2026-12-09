import type { AnnotationFeature } from '@apollo-annotation/mst'
import type { MenuItem } from '@jbrowse/core/ui'
import type { ContentBlock } from '@jbrowse/core/util/blockTypes'
import { alpha } from '@mui/material'

import { getContextMenuItemsForFeature, isSelectedFeature } from '../../util'
import type { LinearApolloDisplay } from '../stateModel'
import type { LinearApolloDisplayMouseEvents } from '../stateModel/mouseEvents'

import type { Glyph, OverlayType } from './Glyph'
import { drawOverlayBox, getFeatureBox, strokeRectInner } from './util'

function draw(
  display: LinearApolloDisplay,
  ctx: CanvasRenderingContext2D,
  feature: AnnotationFeature,
  row: number,
  rowInFeature: number,
  block: ContentBlock,
) {
  const { selectedFeature, theme } = display
  const [top, left, width, height] = getFeatureBox(display, feature, row, block)
  if (width > 2) {
    ctx.fillStyle = theme.palette.background.default
    ctx.fillRect(left, top, width, height)
  }
  strokeRectInner(ctx, left, top, width, height, theme.palette.text.primary)
  if (isSelectedFeature(feature, selectedFeature)) {
    drawOverlay(display, ctx, feature, row, block, 'select')
  }
}

function drawOverlay(
  display: LinearApolloDisplay,
  overlayCtx: CanvasRenderingContext2D,
  feature: AnnotationFeature,
  row: number,
  block: ContentBlock,
  overlayType: OverlayType,
) {
  const [top, left, width, height] = getFeatureBox(display, feature, row, block)
  drawOverlayBox(
    display,
    overlayCtx,
    left,
    top,
    width,
    height,
    feature,
    overlayType,
  )
}

function drawDragPreview(
  display: LinearApolloDisplay,
  overlayCtx: CanvasRenderingContext2D,
  feature: AnnotationFeature,
  row: number,
  block: ContentBlock,
) {
  const { apolloDragging, draggedEdgeLocation, theme } = display
  if (!apolloDragging || draggedEdgeLocation === undefined) {
    return
  }
  const { edge, feature: dragFeature } = apolloDragging
  const min = Math.min(draggedEdgeLocation, dragFeature[edge])
  const max = Math.max(draggedEdgeLocation, dragFeature[edge])

  const [top, left, width, height] = getFeatureBox(
    display,
    { min, max },
    row,
    block,
  )

  overlayCtx.fillStyle = alpha(theme.palette.info.main, 0.2)
  overlayCtx.fillRect(left, top, width, height)

  overlayCtx.setLineDash([6])
  strokeRectInner(overlayCtx, left, top, width, height, theme.palette.info.main)
}

function getLayout(display: LinearApolloDisplay, feature: AnnotationFeature) {
  return {
    byFeature: new Map([[feature._id, 0]]),
    byRow: [[{ feature, rowInFeature: 0 }]],
    min: feature.min,
    max: feature.max,
  }
}

function getContextMenuItems(
  display: LinearApolloDisplayMouseEvents,
): MenuItem[] {
  const { hoveredFeature } = display
  if (!hoveredFeature) {
    return []
  }
  return getContextMenuItemsForFeature(display, hoveredFeature.feature)
}

export const boxGlyph: Glyph = {
  draw,
  drawDragPreview,
  drawOverlay,
  getContextMenuItems,
  getLayout,
  isDraggable: true,
}

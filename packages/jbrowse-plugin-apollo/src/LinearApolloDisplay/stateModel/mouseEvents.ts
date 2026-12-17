import type { AnnotationFeature } from '@apollo-annotation/mst'
import {
  LocationEndChange,
  LocationStartChange,
} from '@apollo-annotation/shared'
import type PluginManager from '@jbrowse/core/PluginManager'
import type { AnyConfigurationSchemaType } from '@jbrowse/core/configuration'
import type { MenuItem } from '@jbrowse/core/ui'
import { doesIntersect2, getSession } from '@jbrowse/core/util'
import { type Instance, addDisposer } from '@jbrowse/mobx-state-tree'
import type { LinearGenomeViewModel } from '@jbrowse/plugin-linear-genome-view'
import { autorun } from 'mobx'
import type { CSSProperties } from 'react'

import {
  type Edge,
  baseUnderMouse,
  getContextMenuItemsForFeature,
  getDraggedEdgeLocation,
  getLocationChangesProblem,
  getPropagatedLocationChanges,
  isCDSFeature,
  isExonFeature,
  nearestBaseBoundary,
  roundPxSpan,
  selectFeatureAndOpenWidget,
  setCanvasSize,
} from '../../util'
import { extendFeatureContextMenuItems } from '../../util/extendFeatureContextMenuItems'
import { isMouseOnFeatureEdge } from '../glyphs/util'
import type { CanvasMouseEvent, CanvasPointerEvent } from '../types'

import { renderingModelFactory } from './rendering'

export interface MousePosition {
  x: number
  y: number
  assemblyName: string
  refName: string
  /** 0-based coordinate of the base under the mouse */
  bp: number
  /**
   * 0-based coordinate of the base boundary nearest the mouse, i.e. where a
   * dragged feature edge (which sits between bases) should go
   */
  edgeBp: number
  regionNumber: number
}

export function getMousePosition(
  event: React.MouseEvent,
  lgv: LinearGenomeViewModel,
): MousePosition {
  const canvas = event.currentTarget
  const { clientX, clientY } = event
  const { left, top } = canvas.getBoundingClientRect()
  const x = clientX - left
  const y = clientY - top
  const pxToBpResult = lgv.pxToBp(x)
  const { index: regionNumber, assemblyName, refName } = pxToBpResult
  const bp = baseUnderMouse(pxToBpResult)
  const edgeBp = nearestBaseBoundary(pxToBpResult)
  return { x, y, assemblyName, refName, bp, edgeBp, regionNumber }
}

export function mouseEventsModelIntermediateFactory(
  pluginManager: PluginManager,
  configSchema: AnyConfigurationSchemaType,
) {
  const LinearApolloDisplayRendering = renderingModelFactory(
    pluginManager,
    configSchema,
  )

  return LinearApolloDisplayRendering.named('LinearApolloDisplayMouseEvents')
    .volatile(() => ({
      apolloDragging: null as {
        start: MousePosition
        current: MousePosition
        feature: AnnotationFeature
        edge: Edge
        shrinkParent: boolean
      } | null,
      cursor: undefined as CSSProperties['cursor'] | undefined,
    }))
    .views((self) => ({
      getMousePosition(event: React.MouseEvent): MousePosition {
        return getMousePosition(event, self.lgv)
      },
      getFeaturesAtMousePosition(mousePosition: MousePosition) {
        const { bp, assemblyName, refName, y } = mousePosition
        const row = Math.floor(y / self.apolloRowHeight)
        const featureLayout = self.layouts.get(assemblyName)?.get(refName)
        if (!featureLayout) {
          return []
        }
        return self.getFeaturesAtPosition(assemblyName, refName, row, bp)
      },
      /** Where the edge being dragged would land, if one is being dragged */
      get draggedEdgeLocation() {
        const { apolloDragging, lgv } = self
        if (!apolloDragging) {
          return
        }
        const region = lgv.displayedRegions[apolloDragging.start.regionNumber]
        return getDraggedEdgeLocation(apolloDragging, region)
      },
    }))
    .actions((self) => ({
      continueDrag(mousePosition: MousePosition, event: CanvasMouseEvent) {
        if (!self.apolloDragging) {
          throw new Error(
            'continueDrag() called with no current drag in progress',
          )
        }
        event.stopPropagation()
        self.apolloDragging = { ...self.apolloDragging, current: mousePosition }
      },
      setDragging(dragInfo?: typeof self.apolloDragging) {
        self.apolloDragging = dragInfo ?? null
      },
    }))
    .actions((self) => ({
      setCursor(cursor?: CSSProperties['cursor']) {
        if (self.cursor !== cursor) {
          self.cursor = cursor
        }
      },
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      updateFilteredTranscripts(forms: string[]) {
        return
      },
    }))
    .actions(() => ({
      // onClick(event: CanvasMouseEvent) {
      onClick() {
        // TODO: set the selected feature
      },
    }))
}

export function mouseEventsModelFactory(
  pluginManager: PluginManager,
  configSchema: AnyConfigurationSchemaType,
) {
  const LinearApolloDisplayMouseEvents = mouseEventsModelIntermediateFactory(
    pluginManager,
    configSchema,
  )

  return LinearApolloDisplayMouseEvents.views((self) => ({
    contextMenuItems(event: React.MouseEvent<HTMLDivElement>): MenuItem[] {
      const mousePosition = self.getMousePosition(event)
      const features = self.getFeaturesAtMousePosition(mousePosition)
      const extendMenuItems = (
        feature: AnnotationFeature,
        menuItems: MenuItem[],
      ) =>
        extendFeatureContextMenuItems(pluginManager, menuItems, {
          feature,
          session: self.session,
          location: 'LinearApolloDisplay',
        })
      if (features.length === 1) {
        return extendMenuItems(
          features[0],
          getContextMenuItemsForFeature(self, features[0]),
        )
      }
      const menuItems: MenuItem[] = []
      for (const feature of features) {
        const glyph = self.getGlyph(feature)
        menuItems.push({
          label: feature.type,
          subMenu: extendMenuItems(feature, [
            ...getContextMenuItemsForFeature(self, feature),
            // @ts-expect-error ts doesn't understand mst extension
            ...glyph.getContextMenuItems(self, feature),
          ]),
        })
      }
      return menuItems
    },
  }))
    .actions((self) => {
      function cancelDragListener(event: KeyboardEvent) {
        if (event.key === 'Escape') {
          self.setDragging()
        }
      }
      return {
        // explicitly pass in a feature in case it's not the same as the one in
        // mousePosition (e.g. if features are drawn overlapping).
        startDrag(
          mousePosition: MousePosition,
          feature: AnnotationFeature,
          edge: Edge,
          shrinkParent = false,
        ) {
          globalThis.addEventListener('keydown', cancelDragListener, true)
          self.apolloDragging = {
            start: mousePosition,
            current: mousePosition,
            feature,
            edge,
            shrinkParent: shrinkParent as boolean,
          }
        },
        endDrag() {
          globalThis.removeEventListener('keydown', cancelDragListener, true)
          if (!self.apolloDragging) {
            throw new Error('endDrag() called with no current drag in progress')
          }
          const { draggedEdgeLocation } = self
          const { edge, feature, start, shrinkParent } = self.apolloDragging
          self.setDragging()
          self.setCursor()
          if (
            draggedEdgeLocation !== undefined &&
            draggedEdgeLocation !== feature[edge]
          ) {
            const { displayedRegions } = self.lgv
            const region = displayedRegions[start.regionNumber]
            const assembly = self.getAssemblyId(region.assemblyName)
            const changes = getPropagatedLocationChanges(
              feature,
              draggedEdgeLocation,
              edge,
              shrinkParent,
              self.session,
            )

            const problem = getLocationChangesProblem(
              feature,
              changes,
              edge,
              self.session,
            )
            if (problem) {
              getSession(self).notify(`Edge not moved: ${problem}`, 'warning')
            } else {
              const change: LocationEndChange | LocationStartChange =
                edge === 'max'
                  ? new LocationEndChange({
                      typeName: 'LocationEndChange',
                      changedIds: changes.map((c) => c.featureId),
                      changes: changes.map((c) => ({
                        featureId: c.featureId,
                        oldEnd: c.oldLocation,
                        newEnd: c.newLocation,
                      })),
                      assembly,
                    })
                  : new LocationStartChange({
                      typeName: 'LocationStartChange',
                      changedIds: changes.map((c) => c.featureId),
                      changes: changes.map((c) => ({
                        featureId: c.featureId,
                        oldStart: c.oldLocation,
                        newStart: c.newLocation,
                      })),
                      assembly,
                    })
              void self.changeManager.submit(change)
            }
          }
        },
      }
    })
    .actions((self) => ({
      onMouseDown(event: CanvasPointerEvent) {
        const mousePosition = self.getMousePosition(event)
        const features = self.getFeaturesAtMousePosition(mousePosition)
        for (const feature of features.toReversed()) {
          const glyph = self.getGlyph(feature)
          if (glyph.isDraggable) {
            // @ts-expect-error ts doesn't understand mst extension
            const edge = isMouseOnFeatureEdge(mousePosition, feature, self)
            if (edge) {
              event.stopPropagation()
              event.currentTarget.setPointerCapture(event.pointerId)
              self.startDrag(mousePosition, feature, edge, true)
              return
            }
          }
        }
      },
      onMouseMove(event: CanvasMouseEvent) {
        const mousePosition = self.getMousePosition(event)
        if (self.apolloDragging) {
          self.setCursor('col-resize')
          self.continueDrag(mousePosition, event)
          return
        }
        const features = self.getFeaturesAtMousePosition(mousePosition)
        let topFeature = features.at(-1)
        // TODO: can we get this special case for CDS to fit nicely in the glyph?
        if (topFeature && isCDSFeature(topFeature, self.session)) {
          const nextFeature = features.at(-2)
          if (nextFeature && !isExonFeature(nextFeature, self.session)) {
            topFeature = nextFeature
          }
        }
        if (topFeature) {
          self.setHoveredFeature({ feature: topFeature, bp: mousePosition.bp })
        } else {
          self.setHoveredFeature()
        }
        for (const feature of features.toReversed()) {
          const glyph = self.getGlyph(feature)
          if (
            glyph.isDraggable &&
            // @ts-expect-error ts doesn't understand mst extension
            isMouseOnFeatureEdge(mousePosition, feature, self)
          ) {
            self.setCursor('col-resize')
            return
          }
        }
        self.setCursor()
      },
      onMouseLeave(_event: CanvasMouseEvent) {
        self.setDragging()
        self.setHoveredFeature()
      },
      onMouseUp(event: CanvasMouseEvent) {
        if (self.apolloDragging) {
          self.endDrag()
          return
        }
        const mousePosition = self.getMousePosition(event)
        const features = self.getFeaturesAtMousePosition(mousePosition)
        let topFeature = features.at(-1)
        // TODO: can we get this special case for CDS to fit nicely in the glyph?
        if (topFeature && isCDSFeature(topFeature, self.session)) {
          const nextFeature = features.at(-2)
          if (nextFeature && !isExonFeature(nextFeature, self.session)) {
            topFeature = nextFeature
          }
        }
        if (topFeature) {
          selectFeatureAndOpenWidget(self, topFeature)
          self.setSelectedFeature(topFeature)
        } else {
          self.setSelectedFeature()
        }
      },
    }))
    .actions((self) => ({
      afterAttach() {
        addDisposer(
          self,
          autorun(
            () => {
              const { lgv, overlayCanvas } = self
              if (
                !lgv.initialized ||
                self.displayMode !== 'features' ||
                !overlayCanvas
              ) {
                return
              }
              const { dynamicBlocks, offsetPx } = lgv
              const ctx = overlayCanvas.getContext('2d')
              if (!ctx) {
                return
              }
              setCanvasSize(
                overlayCanvas,
                dynamicBlocks.totalWidthPx,
                self.featuresHeight(lgv.assemblyNames[0]),
              )
              ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height)
              const { apolloDragging, hoveredFeature } = self
              if (!hoveredFeature) {
                return
              }
              const { feature } = hoveredFeature
              const glyph = self.getGlyph(feature)
              const row = self.getRowForFeature(feature)
              if (row === undefined) {
                return
              }
              const featureRefName = self.getCanonicalRefName(
                feature.assemblyId,
                feature.refSeq,
              )

              for (const block of dynamicBlocks.contentBlocks) {
                const clip = roundPxSpan(
                  block.offsetPx - offsetPx,
                  block.widthPx,
                )
                ctx.save()
                ctx.beginPath()
                ctx.rect(clip.startPx, 0, clip.widthPx, overlayCanvas.height)
                ctx.clip()
                if (
                  block.assemblyName === feature.assemblyId &&
                  block.refName === featureRefName &&
                  doesIntersect2(
                    block.start,
                    block.end,
                    feature.min,
                    feature.max,
                  )
                ) {
                  // draw mouseover hovers
                  glyph.drawOverlay(
                    // @ts-expect-error ts doesn't understand mst extension
                    self,
                    ctx,
                    feature,
                    row,
                    block,
                    'hover',
                  )
                }
                if (apolloDragging) {
                  const { edge, start, feature: dragFeature } = apolloDragging
                  const location = self.draggedEdgeLocation ?? dragFeature[edge]
                  const dragMin = Math.min(location, dragFeature[edge])
                  const dragMax = Math.max(location, dragFeature[edge])
                  if (
                    block.refName === start.refName &&
                    doesIntersect2(block.start, block.end, dragMin, dragMax)
                  ) {
                    const dragGlyph = self.getGlyph(dragFeature)
                    const row = self.getRowForFeature(dragFeature)

                    if (row !== undefined) {
                      // draw dragging previews
                      dragGlyph.drawDragPreview(
                        // @ts-expect-error ts doesn't understand mst extension
                        self,
                        ctx,
                        dragFeature,
                        row,
                        block,
                      )
                    }
                  }
                }

                ctx.restore()
              }
            },
            { name: 'LinearApolloDisplayRenderMouseoverAndDrag' },
          ),
        )
      },
    }))
}

export type LinearApolloDisplayMouseEventsModel = ReturnType<
  typeof mouseEventsModelIntermediateFactory
>
// eslint disable because of
// https://mobx-state-tree.js.org/tips/typescript#using-a-mst-type-at-design-time
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface LinearApolloDisplayMouseEvents
  extends Instance<LinearApolloDisplayMouseEventsModel> {}

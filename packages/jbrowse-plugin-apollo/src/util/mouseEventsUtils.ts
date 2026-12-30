import type { AnnotationFeature } from '@apollo-annotation/mst'
import type { Region } from '@jbrowse/core/util'
import { basePaintedAt } from '@jbrowse/core/util/Base1DUtils'
import type { LinearGenomeViewModel } from '@jbrowse/plugin-linear-genome-view'

import type { ApolloSessionModel } from '../session'

import { isCDSFeature, isExonFeature } from './glyphUtils'

type MinEdge = 'min'
type MaxEdge = 'max'
export type Edge = MinEdge | MaxEdge

interface LocationChange {
  featureId: string
  oldLocation: number
  newLocation: number
}

function isCDS(feature: AnnotationFeature, session?: ApolloSessionModel) {
  return session ? isCDSFeature(feature, session) : feature.type === 'CDS'
}

function isExon(feature: AnnotationFeature, session?: ApolloSessionModel) {
  return session ? isExonFeature(feature, session) : feature.type === 'exon'
}

function expandFeatures(
  feature: AnnotationFeature,
  newLocation: number,
  edge: Edge,
  session?: ApolloSessionModel,
): LocationChange[] {
  const featureId = feature._id
  const oldLocation = feature[edge]
  const changes: LocationChange[] = [{ featureId, oldLocation, newLocation }]
  const { parent } = feature
  if (isCDS(feature, session)) {
    for (const exon of parent?.children?.values() ?? []) {
      const containsOldEdge =
        edge === 'min'
          ? exon.min <= oldLocation && oldLocation < exon.max
          : exon.min < oldLocation && oldLocation <= exon.max
      const extendsExon =
        edge === 'min' ? newLocation < exon.min : newLocation > exon.max
      if (isExon(exon, session) && containsOldEdge && extendsExon) {
        // CDS and exon are siblings: extending the CDS must also keep its
        // terminal coding bases inside the exon, without moving other exons.
        changes.push({
          featureId: exon._id,
          oldLocation: exon[edge],
          newLocation,
        })
      }
    }
  }
  if (
    parent &&
    ((edge === 'min' && parent[edge] > newLocation) ||
      (edge === 'max' && parent[edge] < newLocation))
  ) {
    changes.push(...expandFeatures(parent, newLocation, edge, session))
  }
  return changes
}

function cdsClippedByShrinkingExon(
  exon: AnnotationFeature,
  newLocation: number,
  edge: Edge,
  session?: ApolloSessionModel,
) {
  const siblings = isExon(exon, session) ? exon.parent?.children : undefined
  return [...(siblings?.values() ?? [])].filter(
    (sibling) =>
      isCDS(sibling, session) &&
      exon.min <= sibling[edge] &&
      sibling[edge] <= exon.max &&
      (edge === 'min' ? sibling.min < newLocation : sibling.max > newLocation),
  )
}

function shrinkFeatures(
  feature: AnnotationFeature,
  newLocation: number,
  edge: Edge,
  shrinkParent: boolean,
  session?: ApolloSessionModel,
  childIdsToSkip: string[] = [],
): LocationChange[] {
  const featureId = feature._id
  const oldLocation = feature[edge]
  const changes: LocationChange[] = [{ featureId, oldLocation, newLocation }]
  const { parent, children } = feature
  if (children) {
    for (const [, child] of children) {
      if (childIdsToSkip.includes(child._id)) {
        continue
      }
      if (
        (edge === 'min' && child[edge] < newLocation) ||
        (edge === 'max' && child[edge] > newLocation)
      ) {
        // This feature is already being shrunk, so the child must not
        // shrink it (its parent) again
        changes.push(
          ...shrinkFeatures(child, newLocation, edge, false, session),
        )
      }
    }
  }
  const clippedCDS = cdsClippedByShrinkingExon(
    feature,
    newLocation,
    edge,
    session,
  )
  for (const cds of clippedCDS) {
    changes.push({ featureId: cds._id, oldLocation: cds[edge], newLocation })
  }
  if (parent && shrinkParent) {
    const movedIds = [featureId, ...clippedCDS.map((cds) => cds._id)]
    const siblings: AnnotationFeature[] = []
    if (parent.children) {
      for (const [, c] of parent.children) {
        if (movedIds.includes(c._id)) {
          continue
        }
        siblings.push(c)
      }
    }
    if (siblings.length === 0) {
      changes.push(
        ...shrinkFeatures(
          parent,
          newLocation,
          edge,
          shrinkParent,
          session,
          movedIds,
        ),
      )
    } else {
      const oldLocation = parent[edge]
      const boundedLocation = Math[edge](
        ...siblings.map((s) => s[edge]),
        newLocation,
      )
      if (boundedLocation !== oldLocation) {
        changes.push(
          ...shrinkFeatures(
            parent,
            boundedLocation,
            edge,
            shrinkParent,
            session,
            movedIds,
          ),
        )
      }
    }
  }
  return changes
}

export function getPropagatedLocationChanges(
  feature: AnnotationFeature,
  newLocation: number,
  edge: Edge,
  shrinkParent = false,
  session?: ApolloSessionModel,
): LocationChange[] {
  const oldLocation = feature[edge]
  if (newLocation === oldLocation) {
    throw new Error(`New and existing locations are the same: "${newLocation}"`)
  }
  const shrinking =
    edge === 'min' ? newLocation > oldLocation : newLocation < oldLocation
  if (shrinking) {
    // May need to shrink children and/or parents. A CDS can be reached both
    // as a child and as clipped by its shrinking exon, so keep its first
    // change only.
    const changes = shrinkFeatures(
      feature,
      newLocation,
      edge,
      shrinkParent,
      session,
    )
    const seen = new Set<string>()
    return changes.filter(({ featureId }) => {
      if (seen.has(featureId)) {
        return false
      }
      seen.add(featureId)
      return true
    })
  }
  return expandFeatures(feature, newLocation, edge, session)
}

function featuresById(
  feature: AnnotationFeature,
): Map<string, AnnotationFeature> {
  return new Map([
    [feature._id, feature],
    ...[...(feature.children?.values() ?? [])].flatMap((child) => [
      ...featuresById(child),
    ]),
  ])
}

function locationProblems(
  feature: AnnotationFeature,
  newLocation: number,
  edge: Edge,
  session?: ApolloSessionModel,
) {
  const collapses =
    edge === 'min' ? newLocation >= feature.max : newLocation <= feature.min
  const neighbouringExons = isExon(feature, session)
    ? [...(feature.parent?.children?.values() ?? [])].filter(
        (sibling) =>
          isExon(sibling, session) &&
          (edge === 'min'
            ? sibling.max <= feature.min
            : sibling.min >= feature.max),
      )
    : []
  const crowdsNeighbour = neighbouringExons.some((exon) =>
    edge === 'min' ? newLocation < exon.max + 2 : newLocation > exon.min - 2,
  )
  return [
    ...(collapses ? [`the ${feature.type} would have no bases left`] : []),
    ...(crowdsNeighbour
      ? [`the ${feature.type} would come within 2 bp of the neighbouring exon`]
      : []),
  ]
}

/**
 * Why a set of location changes from `getPropagatedLocationChanges()` should
 * not be applied, checked the way the transcript's exon table checks an edit
 */
export function getLocationChangesProblem(
  feature: AnnotationFeature,
  changes: LocationChange[],
  edge: Edge,
  session?: ApolloSessionModel,
) {
  const features = featuresById(feature.topLevelFeature)
  return changes
    .flatMap(({ featureId, newLocation }) => {
      const changed = features.get(featureId)
      return changed
        ? locationProblems(changed, newLocation, edge, session)
        : []
    })
    .at(0)
}

export interface EdgeDrag {
  feature: AnnotationFeature
  edge: Edge
  start: Pick<MousePosition, 'x' | 'regionNumber'>
  current: Pick<MousePosition, 'x' | 'edgeBp' | 'regionNumber'>
  shrinkParent: boolean
}

/** How far, in pixels, the pointer must move before a press on an edge drags it */
const dragThresholdPx = 4

/**
 * Where a dragged feature edge would land: the base boundary nearest the
 * pointer, kept within the displayed region the drag started in. Until the
 * pointer has moved more than a few pixels the edge stays where it is, so
 * pressing on an edge without dragging it doesn't move it.
 */
export function getDraggedEdgeLocation(
  { current, edge, feature, start }: EdgeDrag,
  region: Pick<Region, 'start' | 'end' | 'reversed'>,
) {
  if (Math.abs(current.x - start.x) <= dragThresholdPx) {
    return feature[edge]
  }
  if (current.regionNumber !== start.regionNumber) {
    // The pointer has left the region: stop at its side the pointer went past
    const pastRightSide = current.x > start.x
    return pastRightSide === Boolean(region.reversed)
      ? region.start
      : region.end
  }
  return Math.min(Math.max(current.edgeBp, region.start), region.end)
}

/**
 * What to show while a feature edge is dragged: where the edge would land
 * (from `getDraggedEdgeLocation()`), 1-based as the exon table shows it, and
 * why it won't move there if it won't
 */
export function getEdgeDragReadout(
  {
    edge,
    feature,
    shrinkParent,
  }: Pick<EdgeDrag, 'edge' | 'feature' | 'shrinkParent'>,
  newLocation: number,
  session?: ApolloSessionModel,
) {
  const oldLocation = feature[edge]
  const oneBased = (location: number) =>
    edge === 'min' ? location + 1 : location
  const problem =
    newLocation === oldLocation
      ? undefined
      : getLocationChangesProblem(
          feature,
          getPropagatedLocationChanges(
            feature,
            newLocation,
            edge,
            shrinkParent,
            session,
          ),
          edge,
          session,
        )
  const isFivePrime = (edge === 'min') === (feature.strand !== -1)
  return [
    `${feature.type} ${isFivePrime ? 'start' : 'end'}: ${oneBased(oldLocation)} → ${oneBased(newLocation)}`,
    ...(problem ? [`Will not move: ${problem}`] : []),
  ]
}

/** extended information about the position of the mouse on the canvas, including the refName, bp, and displayedRegion number */
export interface MousePosition {
  x: number
  y: number
  refName: string
  /** 0-based coordinate of the base under the mouse */
  bp: number
  /**
   * 0-based coordinate of the base boundary nearest the mouse, i.e. where a
   * dragged feature edge (which sits between bases) should go
   */
  edgeBp: number
  regionNumber: number
  feature?: AnnotationFeature
}

export type MousePositionWithFeature = Required<MousePosition>

export function isMousePositionWithFeature(
  mousePosition: MousePosition,
): mousePosition is MousePositionWithFeature {
  return 'feature' in mousePosition
}

/**
 * The 0-based base drawn at a position from `lgv.pxToBp()`. Unlike `coord0`,
 * this is right on reversed regions too. Off the end of a region no base is
 * drawn, so fall back to `coord0` there.
 */
export function baseUnderMouse(
  pxToBpResult: Pick<
    ReturnType<LinearGenomeViewModel['pxToBp']>,
    'start' | 'end' | 'reversed' | 'offset' | 'oob' | 'coord0'
  >,
) {
  const { coord0, offset, oob } = pxToBpResult
  return oob ? coord0 : basePaintedAt(pxToBpResult, offset)
}

/**
 * The 0-based base boundary nearest a position from `lgv.pxToBp()`. Use this
 * rather than the base under the mouse when placing something that sits
 * between bases, like a dragged feature edge.
 */
export function nearestBaseBoundary(
  pxToBpResult: Pick<
    ReturnType<LinearGenomeViewModel['pxToBp']>,
    'start' | 'end' | 'reversed' | 'offset'
  >,
) {
  const { end, offset, reversed, start } = pxToBpResult
  return Math.round(reversed ? end - offset : start + offset)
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
  const { index: regionNumber, refName } = pxToBpResult
  const bp = baseUnderMouse(pxToBpResult)
  const edgeBp = nearestBaseBoundary(pxToBpResult)
  return { x, y, refName, bp, edgeBp, regionNumber }
}

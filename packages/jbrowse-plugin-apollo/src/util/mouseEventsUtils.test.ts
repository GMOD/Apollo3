import {
  type AnnotationFeature,
  AnnotationFeatureModel,
} from '@apollo-annotation/mst'
import {
  LocationEndChange,
  LocationStartChange,
} from '@apollo-annotation/shared'
import { getSnapshot } from '@jbrowse/mobx-state-tree'
import { describe, expect, it } from '@jest/globals'

import type { ApolloSessionModel } from '../session'
import { changeHandlers } from '../session/changeHandlers'

import {
  type Edge,
  baseUnderMouse,
  getDraggedEdgeLocation,
  getEdgeDragReadout,
  getLocationChangesProblem,
  getPropagatedLocationChanges,
} from './mouseEventsUtils'

function createGene(strand: 1 | -1 = 1) {
  const feature = (_id: string, type: string, min: number, max: number) => ({
    _id,
    type,
    min,
    max,
    refSeq: 'chr2',
    strand,
  })
  return AnnotationFeatureModel.create({
    ...feature('gene02', 'gene', 2, 40),
    children: {
      mrna02: {
        ...feature('mrna02', 'mRNA', 2, 28),
        children: {
          exon1: feature('exon1', 'exon', 2, 10),
          exon6: feature('exon6', 'exon', 12, 15),
          exon2: feature('exon2', 'exon', 24, 28),
          cds1: feature('cds1', 'CDS', 3, 26),
        },
      },
      mrna03: {
        ...feature('mrna03', 'mRNA', 4, 30),
        children: { exon3: feature('exon3', 'exon', 4, 30) },
      },
      mrna05: {
        ...feature('mrna05', 'mRNA', 25, 40),
        children: { exon10: feature('exon10', 'exon', 25, 40) },
      },
    },
  })
}

function indexFeatures(
  feature: AnnotationFeature,
): Map<string, AnnotationFeature> {
  return new Map([
    [feature._id, feature],
    ...[...(feature.children?.values() ?? [])].flatMap((child) => [
      ...indexFeatures(child),
    ]),
  ])
}

function getFeature(features: Map<string, AnnotationFeature>, id: string) {
  const feature = features.get(id)
  if (!feature) {
    throw new Error(`Fixture feature ${id} not found`)
  }
  return feature
}

describe('CDS boundary propagation', () => {
  it.each([1, -1] as const)(
    'extends the containing exon and restores the full tree on strand %s',
    async (strand) => {
      const gene = createGene(strand)
      const original = getSnapshot(gene)
      const features = indexFeatures(gene)
      const cds = getFeature(features, 'cds1')
      const changes = getPropagatedLocationChanges(cds, 33, 'max', true)
      expect(changes).toEqual(
        expect.arrayContaining([
          { featureId: 'cds1', oldLocation: 26, newLocation: 33 },
          { featureId: 'exon2', oldLocation: 28, newLocation: 33 },
          { featureId: 'mrna02', oldLocation: 28, newLocation: 33 },
        ]),
      )
      expect(changes.map((change) => change.featureId)).toHaveLength(3)
      const change = new LocationEndChange({
        typeName: 'LocationEndChange',
        assembly: 'assembly',
        changedIds: changes.map((c) => c.featureId),
        changes: changes.map((c) => ({
          featureId: c.featureId,
          oldEnd: c.oldLocation,
          newEnd: c.newLocation,
        })),
      })
      const store = {
        getFeature: (id: string) => features.get(id),
      } as Parameters<typeof changeHandlers.LocationEndChange>[0]
      await changeHandlers.LocationEndChange(store, change)
      expect(getFeature(features, 'exon2').max).toBe(33)
      expect(getFeature(features, 'mrna02').max).toBe(33)
      expect(gene.max).toBe(40)
      expect(getSnapshot(getFeature(features, 'mrna03'))).toEqual(
        original.children?.mrna03,
      )
      expect(getSnapshot(getFeature(features, 'mrna05'))).toEqual(
        original.children?.mrna05,
      )
      expect(getFeature(features, 'exon6').max).toBe(15)
      await changeHandlers.LocationEndChange(store, change.getInverse())
      expect(getSnapshot(gene)).toEqual(original)
    },
  )

  it.each([1, -1] as const)(
    'extends the first exon, transcript and gene at the minimum edge on strand %s',
    async (strand) => {
      const gene = createGene(strand)
      const original = getSnapshot(gene)
      const features = indexFeatures(gene)
      const changes = getPropagatedLocationChanges(
        getFeature(features, 'cds1'),
        0,
        'min',
        true,
      )
      expect(changes.map((c) => c.featureId).sort()).toEqual([
        'cds1',
        'exon1',
        'gene02',
        'mrna02',
      ])
      const change = new LocationStartChange({
        typeName: 'LocationStartChange',
        assembly: 'assembly',
        changedIds: changes.map((c) => c.featureId),
        changes: changes.map((c) => ({
          featureId: c.featureId,
          oldStart: c.oldLocation,
          newStart: c.newLocation,
        })),
      })
      const store = {
        getFeature: (id: string) => features.get(id),
      } as Parameters<typeof changeHandlers.LocationStartChange>[0]
      await changeHandlers.LocationStartChange(store, change)
      expect(getFeature(features, 'exon1').min).toBe(0)
      expect(gene.min).toBe(0)
      expect(getFeature(features, 'exon2').min).toBe(24)
      await changeHandlers.LocationStartChange(store, change.getInverse())
      expect(getSnapshot(gene)).toEqual(original)
    },
  )

  it('expands the gene only when the CDS passes its boundary, without duplicate changes', () => {
    const features = indexFeatures(createGene())
    const changes = getPropagatedLocationChanges(
      getFeature(features, 'cds1'),
      45,
      'max',
      true,
    )
    expect(changes.map((c) => c.featureId).sort()).toEqual([
      'cds1',
      'exon2',
      'gene02',
      'mrna02',
    ])
  })

  it('retains untranslated exon sequence when the new CDS end remains inside its exon', () => {
    const features = indexFeatures(createGene())
    expect(
      getPropagatedLocationChanges(
        getFeature(features, 'cds1'),
        27,
        'max',
        true,
      ),
    ).toEqual([{ featureId: 'cds1', oldLocation: 26, newLocation: 27 }])
  })

  it('retains existing propagation when no exon contains the old CDS edge', () => {
    const gene = createGene()
    getFeature(indexFeatures(gene), 'mrna02').deleteChild('exon2')
    const features = indexFeatures(gene)
    expect(
      getPropagatedLocationChanges(
        getFeature(features, 'cds1'),
        33,
        'max',
        true,
      ).map((c) => c.featureId),
    ).toEqual(['cds1', 'mrna02'])
  })

  it('does not shrink an exon when shortening a CDS', () => {
    const features = indexFeatures(createGene())
    expect(
      getPropagatedLocationChanges(
        getFeature(features, 'cds1'),
        25,
        'max',
        true,
      ),
    ).toEqual([{ featureId: 'cds1', oldLocation: 26, newLocation: 25 }])
  })

  it('does not extend an adjacent exon at the old exclusive CDS end', () => {
    const gene = createGene()
    const transcript = getFeature(indexFeatures(gene), 'mrna02')
    getFeature(indexFeatures(transcript), 'exon2').setMax(26)
    transcript.addChild({
      _id: 'adjacent',
      type: 'exon',
      min: 26,
      max: 28,
      refSeq: 'chr2',
    })
    const features = indexFeatures(gene)
    const changes = getPropagatedLocationChanges(
      getFeature(features, 'cds1'),
      33,
      'max',
      true,
    )
    expect(changes.filter((c) => c.featureId === 'exon2')).toEqual([
      { featureId: 'exon2', oldLocation: 26, newLocation: 33 },
    ])
    expect(changes.some((c) => c.featureId === 'adjacent')).toBe(false)
  })

  it('keeps a later exon and a transcript that already contains the extension unchanged', () => {
    const gene = createGene()
    const transcript = getFeature(indexFeatures(gene), 'mrna02')
    transcript.setMax(40)
    transcript.addChild({
      _id: 'later',
      type: 'exon',
      min: 35,
      max: 40,
      refSeq: 'chr2',
    })
    const features = indexFeatures(gene)
    const changes = getPropagatedLocationChanges(
      getFeature(features, 'cds1'),
      33,
      'max',
      true,
    )
    expect(changes.map((c) => c.featureId)).toEqual(['cds1', 'exon2'])
    expect(getFeature(features, 'later').min).toBe(35)
    expect(transcript.max).toBe(40)
  })

  it('recognizes ontology-equivalent CDS and exon types', () => {
    const features = indexFeatures(createGene())
    const cds = getFeature(features, 'cds1')
    cds.setType('coding_exon')
    getFeature(features, 'exon2').setType('noncoding_exon')
    const ontology = {
      isTypeOf: (type: string, parent: string) =>
        type === parent ||
        (type === 'coding_exon' && parent === 'CDS') ||
        (type === 'noncoding_exon' && parent === 'exon'),
    }
    const session = {
      apolloDataStore: { ontologyManager: { featureTypeOntology: ontology } },
    } as ApolloSessionModel
    expect(
      getPropagatedLocationChanges(cds, 33, 'max', true, session).map(
        (c) => c.featureId,
      ),
    ).toEqual(['cds1', 'exon2', 'mrna02'])
  })

  it('preserves generic feature expansion without extending unrelated exon siblings', () => {
    const features = indexFeatures(createGene())
    const feature = getFeature(features, 'cds1')
    feature.setType('protein_match')
    expect(
      getPropagatedLocationChanges(feature, 33, 'max', true).map(
        (c) => c.featureId,
      ),
    ).toEqual(['cds1', 'mrna02'])
  })
})

describe('exon boundary propagation', () => {
  it.each([1, -1] as const)(
    'moves the CDS start with an exon start dragged past it on strand %s',
    async (strand) => {
      const gene = createGene(strand)
      const original = getSnapshot(gene)
      const features = indexFeatures(gene)
      const changes = getPropagatedLocationChanges(
        getFeature(features, 'exon1'),
        5,
        'min',
        true,
      )
      expect(changes).toEqual([
        { featureId: 'exon1', oldLocation: 2, newLocation: 5 },
        { featureId: 'cds1', oldLocation: 3, newLocation: 5 },
        { featureId: 'mrna02', oldLocation: 2, newLocation: 5 },
        { featureId: 'gene02', oldLocation: 2, newLocation: 4 },
      ])
      const change = new LocationStartChange({
        typeName: 'LocationStartChange',
        assembly: 'assembly',
        changedIds: changes.map((c) => c.featureId),
        changes: changes.map((c) => ({
          featureId: c.featureId,
          oldStart: c.oldLocation,
          newStart: c.newLocation,
        })),
      })
      const store = {
        getFeature: (id: string) => features.get(id),
      } as Parameters<typeof changeHandlers.LocationStartChange>[0]
      await changeHandlers.LocationStartChange(store, change)
      expect(getFeature(features, 'cds1').min).toBe(5)
      await changeHandlers.LocationStartChange(store, change.getInverse())
      expect(getSnapshot(gene)).toEqual(original)
    },
  )

  it('moves the CDS end with an exon end dragged past it', () => {
    const features = indexFeatures(createGene())
    expect(
      getPropagatedLocationChanges(
        getFeature(features, 'exon2'),
        25,
        'max',
        true,
      ),
    ).toEqual([
      { featureId: 'exon2', oldLocation: 28, newLocation: 25 },
      { featureId: 'cds1', oldLocation: 26, newLocation: 25 },
      { featureId: 'mrna02', oldLocation: 28, newLocation: 25 },
    ])
  })

  it('changes each feature once when a transcript start is dragged past its CDS', () => {
    const features = indexFeatures(createGene())
    const changes = getPropagatedLocationChanges(
      getFeature(features, 'mrna02'),
      5,
      'min',
      true,
    )
    expect(changes).toEqual([
      { featureId: 'mrna02', oldLocation: 2, newLocation: 5 },
      { featureId: 'exon1', oldLocation: 2, newLocation: 5 },
      { featureId: 'cds1', oldLocation: 3, newLocation: 5 },
      { featureId: 'gene02', oldLocation: 2, newLocation: 4 },
    ])
  })

  it('leaves the CDS alone when the exon edge stops at or before it', () => {
    const features = indexFeatures(createGene())
    expect(
      getPropagatedLocationChanges(
        getFeature(features, 'exon1'),
        3,
        'min',
        true,
      ).map((c) => c.featureId),
    ).toEqual(['exon1', 'mrna02', 'gene02'])
    expect(
      getPropagatedLocationChanges(
        getFeature(features, 'exon6'),
        13,
        'min',
        true,
      ),
    ).toEqual([{ featureId: 'exon6', oldLocation: 12, newLocation: 13 }])
  })

  it('recognizes an ontology-equivalent CDS', () => {
    const features = indexFeatures(createGene())
    getFeature(features, 'cds1').setType('coding_exon')
    const ontology = {
      isTypeOf: (type: string, parent: string) =>
        type === parent || (type === 'coding_exon' && parent === 'CDS'),
    }
    const session = {
      apolloDataStore: { ontologyManager: { featureTypeOntology: ontology } },
    } as ApolloSessionModel
    expect(
      getPropagatedLocationChanges(
        getFeature(features, 'exon2'),
        25,
        'max',
        true,
        session,
      ).map((c) => c.featureId),
    ).toEqual(['exon2', 'cds1', 'mrna02'])
  })
})

function problem(
  features: Map<string, AnnotationFeature>,
  id: string,
  newLocation: number,
  edge: Edge,
) {
  const feature = getFeature(features, id)
  const changes = getPropagatedLocationChanges(feature, newLocation, edge, true)
  return getLocationChangesProblem(feature, changes, edge)
}

describe('edge drag problems', () => {
  it('accepts an exon edge that keeps 2 bp from the neighbouring exon', () => {
    const features = indexFeatures(createGene())
    expect(problem(features, 'exon2', 17, 'min')).toBeUndefined()
    expect(problem(features, 'exon1', 9, 'max')).toBeUndefined()
    expect(problem(features, 'exon6', 13, 'min')).toBeUndefined()
  })

  it('refuses an exon edge within 2 bp of or past the neighbouring exon', () => {
    const features = indexFeatures(createGene())
    const crowded = 'the exon would come within 2 bp of the neighbouring exon'
    expect(problem(features, 'exon2', 16, 'min')).toBe(crowded)
    expect(problem(features, 'exon6', 11, 'min')).toBe(crowded)
    expect(problem(features, 'exon1', 11, 'max')).toBe(crowded)
    expect(problem(features, 'exon1', 20, 'max')).toBe(crowded)
  })

  it('refuses an exon extended by its CDS into the neighbouring exon', () => {
    const features = indexFeatures(createGene())
    getFeature(features, 'cds1').setMin(13)
    expect(problem(features, 'cds1', 9, 'min')).toBe(
      'the exon would come within 2 bp of the neighbouring exon',
    )
  })

  it('refuses an edge dragged past the other edge of its feature', () => {
    const features = indexFeatures(createGene())
    expect(problem(features, 'exon6', 15, 'min')).toBe(
      'the exon would have no bases left',
    )
  })

  it('refuses an exon edge that would leave its CDS with no bases', () => {
    const features = indexFeatures(createGene())
    const cds = getFeature(features, 'cds1')
    cds.setMin(4)
    cds.setMax(8)
    expect(problem(features, 'exon1', 3, 'max')).toBe(
      'the CDS would have no bases left',
    )
  })
})

describe('getEdgeDragReadout', () => {
  it('gives the old and new edge coordinates 1-based', () => {
    const features = indexFeatures(createGene())
    const exon = getFeature(features, 'exon6')
    const drag = { feature: exon, shrinkParent: true }
    expect(getEdgeDragReadout({ ...drag, edge: 'min' }, 13)).toEqual([
      'exon start: 13 → 14',
    ])
    expect(getEdgeDragReadout({ ...drag, edge: 'max' }, 17)).toEqual([
      'exon end: 15 → 17',
    ])
    expect(getEdgeDragReadout({ ...drag, edge: 'max' }, 15)).toEqual([
      'exon end: 15 → 15',
    ])
  })

  it('calls the 5′ edge of a reverse-strand feature its start', () => {
    const features = indexFeatures(createGene(-1))
    const drag = { feature: getFeature(features, 'exon6'), shrinkParent: true }
    expect(getEdgeDragReadout({ ...drag, edge: 'max' }, 17)).toEqual([
      'exon start: 15 → 17',
    ])
    expect(getEdgeDragReadout({ ...drag, edge: 'min' }, 13)).toEqual([
      'exon end: 13 → 14',
    ])
  })

  it('says why the edge will not move', () => {
    const features = indexFeatures(createGene())
    const exon = getFeature(features, 'exon6')
    expect(
      getEdgeDragReadout(
        { feature: exon, edge: 'max', shrinkParent: true },
        23,
      ),
    ).toEqual([
      'exon end: 15 → 23',
      'Will not move: the exon would come within 2 bp of the neighbouring exon',
    ])
  })
})

/** A drag of a feature's start edge that began in region 0 */
function drag(
  edgeFeature: AnnotationFeature,
  startX: number,
  current: { x: number; edgeBp: number; regionNumber?: number },
) {
  return {
    feature: edgeFeature,
    edge: 'min' as const,
    shrinkParent: true,
    start: { x: startX, regionNumber: 0 },
    current: { regionNumber: 0, ...current },
  }
}

describe('getDraggedEdgeLocation', () => {
  const region = { start: 0, end: 100 }

  it('goes to the base boundary nearest the pointer', () => {
    const exon = getFeature(indexFeatures(createGene()), 'exon6')
    expect(
      getDraggedEdgeLocation(drag(exon, 120, { x: 150, edgeBp: 15 }), region),
    ).toBe(15)
  })

  it('stays put until the pointer has moved more than 4px', () => {
    const exon = getFeature(indexFeatures(createGene()), 'exon6')
    expect(
      getDraggedEdgeLocation(drag(exon, 120, { x: 124, edgeBp: 13 }), region),
    ).toBe(12)
    expect(
      getDraggedEdgeLocation(drag(exon, 120, { x: 116, edgeBp: 11 }), region),
    ).toBe(12)
    expect(
      getDraggedEdgeLocation(drag(exon, 120, { x: 125, edgeBp: 13 }), region),
    ).toBe(13)
  })

  it('stops at the ends of the region', () => {
    const exon = getFeature(indexFeatures(createGene()), 'exon6')
    expect(
      getDraggedEdgeLocation(drag(exon, 120, { x: 0, edgeBp: -7 }), region),
    ).toBe(0)
    expect(
      getDraggedEdgeLocation(drag(exon, 120, { x: 999, edgeBp: 130 }), {
        start: 0,
        end: 30,
      }),
    ).toBe(30)
  })

  it('stops at the side of the region the pointer left by', () => {
    const exon = getFeature(indexFeatures(createGene()), 'exon6')
    const intoNextRegion = drag(exon, 120, {
      x: 999,
      edgeBp: 3,
      regionNumber: 1,
    })
    expect(getDraggedEdgeLocation(intoNextRegion, { start: 0, end: 30 })).toBe(
      30,
    )
    expect(
      getDraggedEdgeLocation(intoNextRegion, {
        start: 0,
        end: 30,
        reversed: true,
      }),
    ).toBe(0)
  })
})

describe('baseUnderMouse', () => {
  const region = { start: 100, end: 200, oob: false }

  it('returns the base at an offset in a forward region', () => {
    expect(baseUnderMouse({ ...region, offset: 0, coord0: 100 })).toBe(100)
    expect(baseUnderMouse({ ...region, offset: 5.5, coord0: 105 })).toBe(105)
  })

  it('returns the base drawn at an offset in a reversed region', () => {
    const reversed = { ...region, reversed: true }
    // The region's first column is base 199, not coord0's 200
    expect(baseUnderMouse({ ...reversed, offset: 0, coord0: 200 })).toBe(199)
    // A base's leftmost column is that base, not the one after it
    expect(baseUnderMouse({ ...reversed, offset: 5, coord0: 195 })).toBe(194)
    expect(baseUnderMouse({ ...reversed, offset: 5.5, coord0: 194 })).toBe(194)
  })

  it('falls back to coord0 out of bounds', () => {
    expect(
      baseUnderMouse({ ...region, oob: true, offset: 105, coord0: 205 }),
    ).toBe(205)
  })
})

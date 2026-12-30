/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import type { AnnotationFeatureSnapshot } from '@apollo-annotation/mst'
import type {
  DisplayType,
  PluggableElementType,
} from '@jbrowse/core/pluggableElementTypes'
import { getContainingView, getSession } from '@jbrowse/core/util'
import type { Feature } from '@jbrowse/core/util/simpleFeature'
import type { LinearGenomeViewModel } from '@jbrowse/plugin-linear-genome-view'
import ObjectID from 'bson-objectid'

import { CollaborationServerDriver } from '../BackendDrivers'
import { CreateApolloAnnotation } from '../components/CreateApolloAnnotation'
import { Apollo as ApolloIcon } from '../menus/Icons'
import type { ApolloSessionModel } from '../session'

function parseCigar(cigar: string): [string, number][] {
  const regex = /(\d+)([MIDNSHPX=])/g
  const result: [string, number][] = []
  let match

  while ((match = regex.exec(cigar)) !== null) {
    result.push([match[2], Number.parseInt(match[1], 10)])
  }

  return result
}

type StrandTag = string | number | undefined

const tagStrands = new Map<StrandTag, 1 | -1>([
  [1, 1],
  ['1', 1],
  ['+', 1],
  [-1, -1],
  ['-1', -1],
  ['-', -1],
])

export function strandFromAlignment(
  tags: Record<string, StrandTag>,
  alignmentStrand: 1 | -1 | undefined,
) {
  const transcriptStrandOnRead = tagStrands.get(tags.ts)
  const transcriptStrand =
    transcriptStrandOnRead &&
    alignmentStrand &&
    (transcriptStrandOnRead === alignmentStrand ? 1 : -1)
  return (
    transcriptStrand ??
    tagStrands.get(tags.TS) ??
    tagStrands.get(tags.XS) ??
    alignmentStrand
  )
}

export function annotationFromAlignmentRead(
  pluggableElement: PluggableElementType,
) {
  if (pluggableElement.name !== 'LinearAlignmentsDisplay') {
    return pluggableElement
  }
  ;(pluggableElement as DisplayType).extendStateModel((stateModel) =>
    stateModel
      .views((self) => ({
        getFirstRegion() {
          const lgv = getContainingView(
            self,
          ) as unknown as LinearGenomeViewModel
          return lgv.dynamicBlocks.contentBlocks[0]
        },
        getAssembly() {
          const firstRegion = this.getFirstRegion()
          const session = getSession(self)
          const { assemblyManager } = session
          const { assemblyName } = firstRegion
          const assembly = assemblyManager.get(assemblyName)
          if (!assembly) {
            throw new Error(`Could not find assembly named ${assemblyName}`)
          }
          return assembly
        },
        getAnnotationFeature(jbrowseFeature: Feature, refSeqId: string) {
          const start: number = jbrowseFeature.get('start')
          const end: number = jbrowseFeature.get('end')
          const name = jbrowseFeature.get('name')

          const strand = strandFromAlignment(
            jbrowseFeature.get('tags') as Record<string, StrandTag>,
            jbrowseFeature.get('strand') as 1 | -1 | undefined,
          )

          const cigarData = jbrowseFeature.get('CIGAR') as string
          const ops = parseCigar(cigarData)
          let position = start
          let currentExonStart: number | undefined
          const exons: {
            start: number
            end: number
          }[] = []

          // Example: [[96,S], [4,M], [4216,N], [357,M], [1,I], [628,M], [94,S]]
          // Results in 2 exons
          // M, = and X are matches -> exon
          // N is a gap in the reference sequence -> intron
          // I, S, H and P -> not counted in reference position
          for (const [op, len] of ops) {
            switch (op) {
              case 'M':
              case '=':
              case 'X': {
                currentExonStart ??= position
                position += len
                break
              }

              case 'N': {
                if (currentExonStart !== undefined) {
                  exons.push({
                    start: currentExonStart,
                    end: position,
                  })
                  currentExonStart = undefined
                }
                position += len
                break
              }
              case 'D': {
                position += len
                break
              }
              case 'I':
              case 'S':
              case 'H':
              case 'P': {
                // These operations do not affect the position in the reference sequence
                break
              }
              default: {
                throw new Error(`Unknown CIGAR operation: ${op}`)
              }
            }
          }

          // If still in exon at end
          if (currentExonStart !== undefined) {
            exons.push({
              start: currentExonStart,
              end: position,
            })
          }

          const newFeature: AnnotationFeatureSnapshot = {
            _id: ObjectID().toHexString(),
            refSeq: refSeqId,
            min: start,
            max: end,
            type: 'mRNA',
            strand,
          }
          if (name) {
            newFeature.attributes = {}
            newFeature.attributes.gff_name = [name]
          }
          if (exons.length === 0) {
            return newFeature
          }

          const children: Record<string, AnnotationFeatureSnapshot> = {}
          newFeature.children = children

          for (const exon of exons) {
            const newExon: AnnotationFeatureSnapshot = {
              _id: ObjectID().toHexString(),
              refSeq: refSeqId,
              min: exon.start,
              max: exon.end,
              type: 'exon',
              strand,
            }
            newFeature.children[newExon._id] = newExon
          }
          return newFeature
        },
      }))
      .views((self) => {
        const superContextMenuItems = self.contextMenuItems
        return {
          contextMenuItems() {
            const session = getSession(self)
            const assembly = self.getAssembly()
            const region = self.getFirstRegion()
            const jbrowseFeature = self.contextMenuFeature
            if (!jbrowseFeature) {
              return superContextMenuItems()
            }
            return [
              ...superContextMenuItems(),
              {
                label: 'Create Apollo annotation',
                icon: ApolloIcon,
                onClick: async () => {
                  const backendDriver = (
                    session as unknown as ApolloSessionModel
                  ).apolloDataStore.getBackendDriver(region.assemblyName)
                  let refSeqId = region.refName
                  if (backendDriver instanceof CollaborationServerDriver) {
                    const backendRefSeqId = await backendDriver.getRefSeqId(
                      region.assemblyName,
                      region.refName,
                    )
                    if (!backendRefSeqId) {
                      throw new Error(
                        `Could not find refSeq for "${region.refName}"`,
                      )
                    }
                    refSeqId = backendRefSeqId
                  }
                  session.queueDialog((doneCallback) => [
                    CreateApolloAnnotation,
                    {
                      session,
                      handleClose: () => {
                        doneCallback()
                      },
                      annotationFeature: self.getAnnotationFeature(
                        jbrowseFeature,
                        refSeqId,
                      ),
                      assembly,
                      refSeqId,
                      region,
                    },
                  ])
                },
              },
            ]
          },
        }
      }),
  )
  return pluggableElement
}

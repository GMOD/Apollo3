/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unnecessary-condition */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import {
  type AnnotationFeatureModel,
  type AnnotationFeatureSnapshot,
  ApolloAssembly,
  type ApolloAssemblySnapshot,
  ApolloRefSeq,
  CheckResult,
  type CheckResultSnapshot,
} from '@apollo-annotation/mst'
import type { FeatureDensity } from '@apollo-annotation/shared'
import {
  type AnyConfigurationModel,
  readConfObject,
} from '@jbrowse/core/configuration'
import { type Region, getSession } from '@jbrowse/core/util'
import type {
  LocalPathLocation,
  UriLocation,
} from '@jbrowse/core/util/types/mst'
import {
  type Instance,
  addDisposer,
  flow,
  getParentOfType,
  getRoot,
  resolveIdentifier,
  types,
} from '@jbrowse/mobx-state-tree'
import { autorun, when } from 'mobx'

import {
  type ApolloInternetAccount,
  type BackendDriver,
  CollaborationServerDriver,
  LocalDriver,
} from '../BackendDrivers'
import { ChangeManager, type JobInput } from '../ChangeManager'
import {
  OntologyManagerType,
  type TextIndexFieldDefinition,
} from '../OntologyManager'
import type { ApolloRootModel } from '../types'
import { getAssemblyMetadata } from '../util/assemblyUtils'

import type { ApolloSessionModel } from './session'

export function clientDataStoreFactory(
  AnnotationFeatureExtended: typeof AnnotationFeatureModel,
) {
  return types
    .model('ClientDataStore', {
      typeName: types.optional(types.literal('Client'), 'Client'),
      assemblies: types.map(ApolloAssembly),
      checkResults: types.map(CheckResult),
      ontologyManager: types.optional(OntologyManagerType, {}),
    })
    .views((self) => ({
      get internetAccounts() {
        return getRoot<ApolloRootModel>(self).internetAccounts
      },

      get pluginConfiguration() {
        return getRoot<ApolloRootModel>(self).jbrowse.configuration.ApolloPlugin
      },
      getFeature(featureId: string) {
        return resolveIdentifier(
          AnnotationFeatureExtended,
          self.assemblies,
          featureId,
        )
      },
    }))
    .actions((self) => ({
      addAssembly(assemblyId: string) {
        const assemblySnapshot: ApolloAssemblySnapshot = {
          _id: assemblyId,
          refSeqs: {},
        }
        return self.assemblies.put(assemblySnapshot)
      },
    }))
    .actions((self) => ({
      addFeature(assemblyId: string, feature: AnnotationFeatureSnapshot) {
        const session = getSession(self)
        const { assemblyManager } = session
        let apolloAssembly = self.assemblies.get(assemblyId)
        if (!apolloAssembly) {
          // maybe it's a valid assembly that we haven't loaded yet
          const assembly = assemblyManager.get(assemblyId)
          if (!assembly) {
            throw new Error(
              `Could not find assembly "${assemblyId}" to add feature "${feature._id}"`,
            )
          }
          apolloAssembly = self.addAssembly(assemblyId)
        }
        let ref = apolloAssembly.refSeqs.get(feature.refSeq)
        if (!ref) {
          // maybe it's a valid refName that we haven't loaded yet
          const assembly = assemblyManager.get(assemblyId)
          if (!assembly) {
            throw new Error(
              `Could not find assembly "${assemblyId}" to add feature "${feature._id}"`,
            )
          }
          const canonicalRefName = assembly.getCanonicalRefName(feature.refSeq)
          if (!canonicalRefName) {
            throw new Error(
              `Could not find refSeq "${feature.refSeq}" to add feature "${feature._id}"`,
            )
          }
          ref = apolloAssembly.addRefSeq(feature.refSeq, canonicalRefName)
        }
        if (!ref) {
          throw new Error(`Could not find or create refSeq "${feature.refSeq}"`)
        }
        ref.features.put(feature)
      },
      deleteFeature(featureId: string) {
        const feature = self.getFeature(featureId)
        if (!feature) {
          throw new Error(`Could not find feature "${featureId}" to delete`)
        }
        const { _id, parent } = feature
        if (parent) {
          parent.deleteChild(featureId)
        } else {
          const refSeq = getParentOfType(feature, ApolloRefSeq)
          refSeq.deleteFeature(_id)
        }
      },
      deleteAssembly(assemblyId: string) {
        self.assemblies.delete(assemblyId)
      },
      addCheckResult(checkResult: CheckResultSnapshot) {
        self.checkResults.put(checkResult)
      },
      addCheckResults(checkResults: CheckResultSnapshot[]) {
        for (const checkResult of checkResults) {
          if (!self.checkResults.has(checkResult._id)) {
            self.checkResults.put(checkResult)
          }
        }
      },
      deleteCheckResult(checkResultId: string) {
        self.checkResults.delete(checkResultId)
      },
      clearCheckResults() {
        self.checkResults.clear()
      },
    }))
    .volatile((self) => ({
      changeManager: new ChangeManager(self as ClientDataStoreModel),
      collaborationServerDriver: new CollaborationServerDriver(
        self as ClientDataStoreModel,
      ),
      localDriver: new LocalDriver(self as ClientDataStoreModel),
      /**
       * Incremented after each change is applied and saved, so that summaries
       * of the data (like feature density) know to refresh
       */
      changeCount: 0,
    }))
    .actions((self) => ({
      incrementChangeCount() {
        self.changeCount++
      },
      afterCreate() {
        addDisposer(
          self,
          autorun(() => {
            // Merge in the ontologies from our plugin configuration.
            // Ontologies of a given name that are already in the session
            // take precedence over the ontologies in the configuration.
            const { ontologyManager, pluginConfiguration } = self
            const configuredOntologies =
              pluginConfiguration.ontologies as AnyConfigurationModel[]
            for (const ont of configuredOntologies || []) {
              const [name, version, source, indexFields] = [
                readConfObject(ont, 'name') as string,
                readConfObject(ont, 'version') as string,
                readConfObject(ont, 'source') as
                  | Instance<typeof LocalPathLocation>
                  | Instance<typeof UriLocation>,
                readConfObject(
                  ont,
                  'textIndexFields',
                ) as TextIndexFieldDefinition[],
              ]
              if (!ontologyManager.findOntology(name)) {
                const session = getSession(
                  self,
                ) as unknown as ApolloSessionModel
                // eslint-disable-next-line @typescript-eslint/unbound-method
                const { jobStatusWidget, showJobStatusWidget } = session
                const controller = new AbortController()
                const jobName = `Loading ontology "${name}"`
                const job: JobInput = {
                  name: jobName,
                  statusMessage: `Loading ontology "${name}", version "${version}", this may take a while`,
                  progressPct: 0,
                  cancelCallback: () => {
                    controller.abort(
                      new DOMException(
                        `Canceling loading of ontology "${name}"`,
                        'AbortError',
                      ),
                    )
                    jobStatusWidget.addJob({ name: job.name, state: 'aborted' })
                  },
                  state: 'running',
                }
                const update = (message: string, progress: number): void => {
                  if (progress === 0) {
                    jobStatusWidget.addJob(job)
                    return
                  }
                  if (progress === 100) {
                    jobStatusWidget.addJob({
                      name: job.name,
                      statusMessage: `Loaded ontology "${name}"`,
                      state: 'finished',
                    })
                    return
                  }
                  jobStatusWidget.updateJobStatus(jobName, message, progress)
                  return
                }
                ontologyManager.addOntology(name, version, source, {
                  textIndexing: { indexFields },
                  update,
                })
                const ontology = ontologyManager.findOntology(name)
                when(
                  () => ontology?.dataStore !== undefined,
                  () => {
                    void ontology?.dataStore?.db.catch((error: unknown) => {
                      jobStatusWidget.addJob({
                        name: job.name,
                        statusMessage: `Could not load ontology "${name}": ${String(error)}`,
                        state: 'aborted',
                      })
                      showJobStatusWidget()
                    })
                  },
                )
              }
            }
            // TODO: add in any configured ontology prefixes that we don't already
            // have in the session (or hardcoded in the model)
          }),
        )
      },
    }))
    .views((self) => ({
      /**
       * The config ID of the internet account for the collaboration server
       * that hosts this assembly. `undefined` if the assembly isn't loaded or
       * isn't on a collaboration server.
       */
      getInternetAccountConfigId(assemblyId: string): string | undefined {
        const { assemblyManager } = getSession(self)
        const assembly = assemblyManager.get(assemblyId)
        if (!assembly) {
          return
        }
        return getAssemblyMetadata(assembly).internetAccountConfigId
      },
    }))
    .views((self) => ({
      // Uses `self` rather than `this` because callers such as ChangeManager
      // destructure this method off the store
      getBackendDriver(assemblyId: string): BackendDriver | undefined {
        const { assemblyManager } = getSession(self)
        if (!assemblyManager.get(assemblyId)) {
          return
        }
        if (self.getInternetAccountConfigId(assemblyId)) {
          return self.collaborationServerDriver
        }
        return self.localDriver
      },
      /**
       * Summarize the features in a region without loading them. Resolves to
       * `undefined` if the region's assembly has no Apollo backend.
       */
      async getFeatureDensity(
        region: Region,
        binSize: number,
        featureTypes?: string[],
      ): Promise<FeatureDensity | undefined> {
        const backendDriver = this.getBackendDriver(region.assemblyName)
        return backendDriver?.getFeatureDensity(region, binSize, featureTypes)
      },
      getInternetAccount(assemblyName?: string, internetAccountId?: string) {
        if (!(assemblyName ?? internetAccountId)) {
          throw new Error(
            'Must provide either assemblyName or internetAccountId',
          )
        }
        let configId = internetAccountId
        if (assemblyName && !configId) {
          const { assemblyManager } = getSession(self)
          const assembly = assemblyManager.get(assemblyName)
          if (!assembly) {
            throw new Error(`No assembly found with name ${assemblyName}`)
          }
          ;({ internetAccountConfigId: configId } =
            getAssemblyMetadata(assembly))
        }
        const { internetAccounts } = self
        const internetAccount = internetAccounts.find(
          (ia) => ia.internetAccountId === configId,
        ) as ApolloInternetAccount | undefined
        if (!internetAccount) {
          throw new Error(
            `No InternetAccount found with config id ${internetAccountId}`,
          )
        }
        return internetAccount
      },
    }))
    .actions((self) => ({
      loadFeatures: flow(function* loadFeatures(regions: Region[]) {
        for (const region of regions) {
          const backendDriver = self.getBackendDriver(region.assemblyName)
          if (!backendDriver) {
            return
          }
          const [features, checkResults] = (yield backendDriver.getFeatures(
            region,
          )) as [AnnotationFeatureSnapshot[], CheckResultSnapshot[]]
          if (features.length === 0) {
            continue
          }
          const { assemblyName, refName } = region
          const assembly =
            self.assemblies.get(assemblyName) ??
            self.assemblies.put({ _id: assemblyName, refSeqs: {} })
          const [firstFeature] = features
          const ref =
            assembly.refSeqs.get(firstFeature.refSeq) ??
            assembly.refSeqs.put({
              _id: firstFeature.refSeq,
              name: refName,
              features: {},
            })
          for (const feature of features) {
            if (!ref.features.has(feature._id)) {
              ref.features.put(feature)
            }
          }
          self.addCheckResults(checkResults)
        }
      }),
      loadRefSeq: flow(function* loadRefSeq(regions: Region[]) {
        for (const region of regions) {
          const backendDriver = self.getBackendDriver(region.assemblyName)
          if (!backendDriver) {
            return
          }
          const { refSeq, seq } = yield backendDriver.getSequence(region)
          const { assemblyName, end, refName, start } = region
          const assembly =
            self.assemblies.get(assemblyName) ??
            self.assemblies.put({ _id: assemblyName, refSeqs: {} })
          const ref =
            assembly.refSeqs.get(refSeq) ??
            assembly.refSeqs.put({ _id: refSeq, name: refName, sequence: [] })
          ref.addSequence({ start, stop: end, sequence: seq })
        }
      }),
    }))
}

export type ClientDataStoreStateModel = ReturnType<
  typeof clientDataStoreFactory
>
// eslint disable because of
// https://mobx-state-tree.js.org/tips/typescript#using-a-mst-type-at-design-time
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ClientDataStoreModel
  extends Instance<ClientDataStoreStateModel> {}

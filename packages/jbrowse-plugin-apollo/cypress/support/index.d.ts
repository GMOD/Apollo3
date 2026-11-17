/// <reference types="cypress" />

declare namespace Cypress {
  interface Chainable {
    deleteIndexedDatabases(): Chainable<void>
    addOntologies(): Chainable<void>
    preloadSequenceOntology(): Chainable<void>
    loginAsGuest(): Chainable<void>
    waitForApolloConfig(): Chainable<void>
    openLocalApollo(): Chainable<void>
    deleteAssemblies(): Chainable<void>
    selectFromTrackMenu(menuItemNameOrPath: string | string[]): Chainable<void>
    selectFromApolloMenu(menuItemNameOrPath: string | string[]): Chainable<void>
    annotationTrackAppearance(
      appearance:
        | 'Show both graphical and table display'
        | 'Show graphical display'
        | 'Show table display',
    ): Chainable<void>
    addAssemblyFromGff(
      assemblyName: string,
      fin: string,
      launch?: boolean,
      loadFeatures?: boolean,
    ): Chainable<void>
    selectAssemblyToView(
      assemblyName: string,
      locationOrSearch?: string,
    ): Chainable<void>
    searchFeatures(query: string, expectedNumOfHits: number): Chainable<void>
    currentLocationEquals(
      contig: string,
      start: number,
      end: number,
      tolerance: number,
    ): Chainable<void>
    importFeatures(
      gffFile: string,
      assemblyName: string,
      hasExistingFeatures?: boolean,
      deleteExistingFeatures?: boolean,
    ): Chainable<void>
    closeSearchBox(): Chainable<void>
    refreshTableEditor(): Chainable<void>
    /** Log in as a separate guest session and yield its token */
    loginAsOtherGuest(): Chainable<string>
  }
}

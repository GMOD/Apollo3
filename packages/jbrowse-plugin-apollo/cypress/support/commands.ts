import { type IDBPDatabase, openDB } from 'idb'

import { defaultPrefixes } from '../../src/OntologyManager/OntologyStore/prefixes'

/**
 * In CI, the browser sometimes fails to load one of JBrowse's code files
 * ("ChunkLoadError"), and JBrowse shows a "Fatal error" dialog instead of the
 * app. On every page load, watch for that dialog and reload the page (what its
 * "Refresh" button does) if it appears, at most a few times per test. Other
 * fatal errors are left for the test to fail on. This runs in the page rather
 * than as Cypress commands so it doesn't depend on what the test is doing.
 */
const chunkLoadRefreshesKey = 'cypress-chunk-load-error-refreshes'
Cypress.on('window:load', (win) => {
  const timer = win.setInterval(() => {
    const failed = [...win.document.querySelectorAll('[role="dialog"]')].some(
      (dialog) =>
        dialog.textContent.includes('Fatal error') &&
        dialog.textContent.includes('ChunkLoadError'),
    )
    if (!failed) {
      return
    }
    win.clearInterval(timer)
    // sessionStorage is cleared between tests, so this is a per-test limit
    const refreshes = Number(win.sessionStorage.getItem(chunkLoadRefreshesKey))
    if (refreshes >= 3) {
      return
    }
    win.sessionStorage.setItem(chunkLoadRefreshesKey, String(refreshes + 1))
    win.location.reload()
  }, 500)
})

/**
 * After a page load, the Apollo session fetches the server's config and
 * rebuilds the whole app with it, which replaces every element on the page and
 * discards anything done before that (e.g. a launched view or an open menu).
 * Wait for the rebuilt app, whose config has `hasRole` set.
 */
Cypress.Commands.add('waitForApolloConfig', () => {
  cy.window({ timeout: 20_000 })
    .its('JBrowseRootModel.jbrowse.configuration.ApolloPlugin.hasRole')
    .should('equal', true)
})

Cypress.Commands.add('loginAsGuest', () => {
  cy.visit('/?config=http://localhost:3999/jbrowse/config.json', {
    // JBrowse remembers trusted plugins, so forget them to make sure the trust
    // dialog appears even if this has already been called in the same test
    onBeforeLoad(win) {
      win.localStorage.removeItem('jbrowse-trusted-plugins')
    },
  })
  cy.contains('Yes, I trust it', { timeout: 10_000 }).click()
  // The login dialog doesn't always appear (e.g. in CI), so poll for it for a
  // few seconds and continue on if it never shows up
  const deadline = Date.now() + 2000
  function clickGuestLoginIfPresent() {
    cy.get('body').then(($body) => {
      const guestLogin = $body.find(':contains("Continue as Guest")').last()
      if (guestLogin.length > 0) {
        cy.wrap(guestLogin).click()
        // eslint-disable-next-line cypress/no-unnecessary-waiting
        cy.wait(2000)
        cy.reload()
        return
      }
      if (Date.now() < deadline) {
        // eslint-disable-next-line cypress/no-unnecessary-waiting
        cy.wait(250)
        clickGuestLoginIfPresent()
      }
    })
  }
  clickGuestLoginIfPresent()
})

/**
 * Open JBrowse with a static config that declares the Apollo plugin, so Apollo
 * runs without a collaboration server and stores features in IndexedDB
 */
Cypress.Commands.add('openLocalApollo', () => {
  cy.visit(
    '/?config=http://localhost:9000/cypress/fixtures/local.config.json',
    {
      // JBrowse remembers trusted plugins, so forget them to make sure the trust
      // dialog appears even if this has already been called in the same test
      onBeforeLoad(win) {
        win.localStorage.removeItem('jbrowse-trusted-plugins')
      },
    },
  )
  cy.contains('Yes, I trust it', { timeout: 10_000 }).click()
})

Cypress.Commands.add('deleteAssemblies', () => {
  for (const x of ['assemblies', 'features']) {
    cy.log(x)
    cy.deleteMany({}, { collection: x }).then((results: undefined) => {
      cy.log(`Collection ${x}: ${results}`)
    })
  }
})

type OntologyKey = 'nodes' | 'edges' | 'meta'

async function loadOntology(
  ontologyGZip: ArrayBuffer,
  name: string,
  version: number,
) {
  const blob = new Blob([ontologyGZip])
  const ds = new DecompressionStream('gzip')
  const decompressedStream = blob.stream().pipeThrough(ds)
  const ontologyBlob = await new Response(decompressedStream).blob()
  const ontologyJSON = await ontologyBlob.text()
  const ontologyData = JSON.parse(ontologyJSON) as Record<
    OntologyKey,
    unknown[]
  >
  // The app only uses a cached ontology if its stored prefixes match the app's
  // own (see isDatabaseCurrent). The prefixes in so.json.gz were lost when it
  // was dumped to JSON (a Map serializes as {}), so use the app's defaults.
  // Otherwise the app reloads the ontology in the background, and when that
  // finishes it opens the Jobs list drawer at an unpredictable time.
  // @ts-expect-error could use more typing
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  ontologyData.meta[0].storeOptions.prefixes = new Map(
    Object.entries(defaultPrefixes),
  )
  await openDB(name, version, {
    // eslint-disable-next-line @typescript-eslint/no-misused-promises
    async upgrade(database: IDBPDatabase): Promise<void> {
      const meta = database.createObjectStore('meta')
      await meta.add(ontologyData.meta[0], 'meta')
      const nodes = database.createObjectStore('nodes', { keyPath: 'id' })
      nodes.createIndex('by-label', 'lbl')
      nodes.createIndex('by-type', 'type')
      nodes.createIndex('by-synonym', ['meta', 'synonyms', 'val'])
      nodes.createIndex('full-text-words', 'fullTextWords', {
        multiEntry: true,
      })
      for (const node of ontologyData.nodes) {
        await nodes.add(node)
      }
      const edges = database.createObjectStore('edges', { autoIncrement: true })
      edges.createIndex('by-subject', 'sub')
      edges.createIndex('by-object', 'obj')
      edges.createIndex('by-predicate', 'pred')
      for (const edge of ontologyData.edges) {
        await edges.add(edge)
      }
    },
  })
}

Cypress.Commands.add('deleteIndexedDatabases', () => {
  // A delete can be "blocked" for a moment while the previous test's page
  // closes its connections. It goes ahead once they're closed, so wait for
  // "success" rather than failing on "blocked". Waiting matters: if a delete
  // is still pending when something (e.g. preloadSequenceOntology) writes to
  // the same database, that data can be wiped out.
  cy.wrap(null).then({ timeout: 20_000 }, async () => {
    const dbs = await globalThis.indexedDB.databases()
    await Promise.all(
      dbs.map(
        (db) =>
          new Promise<void>((resolve, reject) => {
            if (!db.name) {
              resolve()
              return
            }
            const request = globalThis.indexedDB.deleteDatabase(db.name)
            request.addEventListener('success', () => {
              resolve()
            })
            request.addEventListener('error', () => {
              reject(request.error ?? new Error('deleteDatabase failed'))
            })
          }),
      ),
    )
  })
})

Cypress.Commands.add('addOntologies', () => {
  cy.deleteMany({}, { collection: 'jbrowseconfigs' })
  cy.insertOne(
    {
      configuration: {
        ApolloPlugin: {
          ontologies: [
            {
              name: 'Sequence Ontology',
              version: 'unversioned',
              source: {
                uri: 'http://localhost:9000/test_data/so-2024-11-18.json',
                locationType: 'UriLocation',
              },
            },
          ],
        },
      },
    },
    { collection: 'jbrowseconfigs' },
  )
  cy.preloadSequenceOntology()
})

Cypress.Commands.add('preloadSequenceOntology', () => {
  // so.json.gz was generated from an IndexedDB dump using the script found at
  // https://gist.github.com/loilo/ed43739361ec718129a15ae5d531095b
  cy.readFile<ArrayBuffer>('cypress/data/so.json.gz', null).then((soGZip) => {
    cy.wrap<Promise<void>>(
      loadOntology(
        soGZip,
        'Apollo Ontology "Sequence Ontology" "unversioned"',
        2,
      ),
      { timeout: 120_000 },
    )
  })
})

Cypress.Commands.add(
  'annotationTrackAppearance',
  (
    appearance:
      | 'Show both graphical and table display'
      | 'Show graphical display'
      | 'Show table display',
  ) => {
    cy.wrap(Cypress.$('body')).within(() => {
      // cy.wrap() makes it work inside within() scope - see
      // https://github.com/cypress-io/cypress/issues/6666
      cy.get('[data-testid="track_menu_icon"]').click()
      cy.contains('Appearance').trigger('mouseover')
      cy.contains(appearance).click()
      // Radio items keep the menu open, so close the submenu and the track
      // menu. Don't assume how many Escape presses that takes, just keep
      // pressing until no menu is left.
      function closeMenus(attemptsLeft: number) {
        // Already within <body>, so cy.root() is the body
        cy.root().then(($body) => {
          if ($body.find('[role="menu"]').length === 0) {
            return
          }
          if (attemptsLeft === 0) {
            throw new Error('Could not close the track menu')
          }
          cy.press(Cypress.Keyboard.Keys.ESC)
          // Let the menu's close transition finish before checking again
          // eslint-disable-next-line cypress/no-unnecessary-waiting
          cy.wait(250)
          closeMenus(attemptsLeft - 1)
        })
      }
      closeMenus(5)
    })
  },
)

Cypress.Commands.add(
  'selectFromTrackMenu',
  (menuItemNameOrPath: string | string[]) => {
    const menuItemPath = Array.isArray(menuItemNameOrPath)
      ? menuItemNameOrPath
      : [menuItemNameOrPath]
    const menuItemName = menuItemPath.at(-1)
    if (!menuItemName) {
      return
    }
    const menuItemPathPrefix = menuItemPath.slice(0, -1)
    cy.wrap(Cypress.$('body')).within(() => {
      // cy.wrap() makes it work inside within() scope - see
      // https://github.com/cypress-io/cypress/issues/6666
      cy.get('[data-testid="track_menu_icon"]').click()
      for (const pathPart of menuItemPathPrefix) {
        cy.contains(pathPart, { timeout: 10_000 }).click()
      }
      cy.contains(menuItemName, { timeout: 10_000 }).click()
    })
  },
)

Cypress.Commands.add(
  'selectFromApolloMenu',
  (menuItemNameOrPath: string | string[]) => {
    const menuItemPath = Array.isArray(menuItemNameOrPath)
      ? menuItemNameOrPath
      : [menuItemNameOrPath]
    const menuItemName = menuItemPath.at(-1)
    if (!menuItemName) {
      return
    }
    const [firstMenuItem] = menuItemPath
    const menuItemPathPrefix = menuItemPath.slice(0, -1)
    // Some items (e.g. "Admin") are only added once the user's role is known,
    // and an already-open menu doesn't pick them up, so reopen the menu until
    // the item is there
    const deadline = Date.now() + 10_000
    function openApolloMenu() {
      cy.get('button', { timeout: 10_000 })
        .contains('Apollo')
        .click({ force: true, timeout: 10_000 })
      cy.get('[role="menu"]', { timeout: 10_000 }).then(($menu) => {
        if ($menu.text().includes(firstMenuItem) || Date.now() > deadline) {
          return
        }
        // Already within <body>, so cy.root() is the body
        cy.root().type('{esc}')
        // eslint-disable-next-line cypress/no-unnecessary-waiting
        cy.wait(500)
        openApolloMenu()
      })
    }
    cy.wrap(Cypress.$('body')).within(() => {
      cy.waitForApolloConfig()
      openApolloMenu()
      for (const pathPart of menuItemPathPrefix) {
        cy.contains(pathPart, { timeout: 10_000 }).click()
      }
      cy.contains(menuItemName, { timeout: 10_000 }).click()
    })
  },
)

Cypress.Commands.add(
  'addAssemblyFromGff',
  (assemblyName, fin, launch = true, loadFeatures = true) => {
    cy.selectFromApolloMenu(['Admin', 'Add Assembly'])
    cy.get('form[data-testid="submit-form"]').within(() => {
      cy.get('input[type="TextField"]').type(assemblyName)
      cy.contains('GFF3 input')
        .parent()
        .parent()
        .within(() => {
          cy.get('button').click()
        })
      cy.get('input[data-testid="gff3-input-file"]').selectFile(fin)
      cy.contains('Load features from GFF3').within(() => {
        cy.get('input[type="checkbox"]').should('be.checked')
        if (!loadFeatures) {
          cy.get('input[type="checkbox"]').click()
          cy.get('input[type="checkbox"]').should('not.be.checked')
        }
      })
      cy.intercept('/changes').as('changes')
      cy.get('Button[data-testid="submit-button"]').click()
      cy.wait('@changes').its('response.statusCode').should('match', /2../)
    })

    cy.contains(`UploadAssemblyFile for ${assemblyName}`)
      .closest('.MuiCard-root')
      .should('contain', 'Uploaded')
    cy.contains(
      loadFeatures
        ? 'AddAssemblyAndFeaturesFromFileChange'
        : 'AddAssemblyFromFileChange',
    )
      .closest('.MuiCard-root')
      .should('contain', 'Finished')
    cy.get('button[aria-label="Close drawer"]', { timeout: 10_000 }).click()
    // Give JBrowse's session autosave (debounced 400ms) time to catch up so the
    // reload doesn't restore the session from before the change finished
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.wait(1000)
    cy.reload()
    cy.waitForApolloConfig()
    if (launch) {
      cy.contains('button', 'Launch view', { timeout: 10_000 }).click()
    }
    cy.contains('Select assembly to view', { timeout: 10_000 })
  },
)

Cypress.Commands.add(
  'selectAssemblyToView',
  (assemblyName, locationOrSearch) => {
    cy.contains('Select assembly to view', { timeout: 10_000 })

    cy.contains('Assembly')

    cy.get('div')
      .contains('Assembly')
      .parent()
      .then((el) => {
        if (!el.text().includes(assemblyName)) {
          cy.get('div').contains('Assembly').parent().click()
          cy.get('li').contains(assemblyName).click()
        }
      })
    cy.intercept('POST', '/users/userLocation').as('selectAssemblyToViewDone')
    if (locationOrSearch) {
      cy.get('input[placeholder="Search for location"]').type(
        `{selectall}{backspace}${locationOrSearch}{enter}`,
      )
    } else {
      cy.contains('button', /^Open$/, { matchCase: false }).click()
    }
    cy.wait('@selectAssemblyToViewDone')
  },
)

Cypress.Commands.add('searchFeatures', (query, expectedNumOfHits) => {
  if (expectedNumOfHits < 0) {
    throw new Error(
      `Expected number of hits must be >= 0. Got: ${expectedNumOfHits}`,
    )
  }
  cy.intercept('POST', '/users/userLocation').as(`search ${query}`)
  cy.get('input[placeholder="Search for location"]').type(
    `{selectall}{backspace}${query}{enter}`,
  )
  if (expectedNumOfHits === 0) {
    cy.contains(`No results found for "${query}"`)
  } else if (expectedNumOfHits === 1) {
    // Don't wait for the user location post: it's skipped when the hit is
    // already in view. Instead wait for the location box to go from the query
    // back to a location string, which happens once navigation is done.
    cy.get('input[placeholder="Search for location"]')
      .invoke('val')
      .should('match', /^[^:\s]+:[\d,]+\.\.[\d,]+$/)
    cy.contains('Search results').should('not.exist')
  } else {
    cy.contains('Search results')
      .parents('div')
      .first()
      .within(() => {
        cy.get('tbody')
          .find('tr')
          .then((rows) => {
            expect(rows.length).equal(expectedNumOfHits)
          })
      })
  }
})

Cypress.Commands.add('closeSearchBox', () => {
  cy.contains('Search results', { matchCase: false })
    .parent()
    .parent()
    .within(() => {
      cy.get('[data-testid="CloseIcon"]').click()
    })
})

Cypress.Commands.add(
  'currentLocationEquals',
  (contig, start, end, tolerance) => {
    cy.get('input[placeholder="Search for location"]')
      .invoke('val')
      .as('currentLocation')

    cy.get<string>('@currentLocation').should((currentLocation) => {
      const [xcontig, s, e] = currentLocation.split(/:|\.\./)
      const xstart: number = Number.parseInt(s.replace(',', ''), 10)
      const xend: number = Number.parseInt(e.replace(',', ''), 10)
      expect(xcontig).equal(contig)
      expect(xstart).to.be.within(start - tolerance, start + tolerance)
      expect(xend).to.be.within(end - tolerance, end + tolerance)
    })
  },
)

Cypress.Commands.add(
  'importFeatures',
  (
    gffFile,
    assemblyName,
    hasExistingFeatures = false,
    deleteExistingFeatures = false,
  ) => {
    cy.selectFromApolloMenu(['Admin', 'Import Features'])
    cy.contains('Import Features from GFF3 file', { matchCase: false })
      .parent()
      .within(() => {
        cy.contains('Upload GFF3 to load features', { matchCase: false })
          .parent()
          .within(() => {
            cy.get('input[type="file"]').selectFile(gffFile)
          })

        cy.get('[role="combobox"]').click()
      })
    cy.contains('li', assemblyName, { timeout: 10_000 }).click()

    if (hasExistingFeatures) {
      cy.contains('label', 'Delete existing features').within(() => {
        if (deleteExistingFeatures) {
          cy.get('input[type="checkbox"]').click()
          cy.get('input[type="checkbox"]').should('be.checked')
        } else {
          cy.get('input[type="checkbox"]').should('be.not.checked')
        }
      })
    }

    cy.contains('button', 'Submit').click()
    cy.contains('Importing features for')
      .closest('.MuiCard-root')
      .should('contain', 'Imported features')
    cy.contains('AddFeaturesFromFileChange')
      .closest('.MuiCard-root')
      .should('contain', 'Finished')
  },
)

Cypress.Commands.add('refreshTableEditor', () => {
  // Refresh table editor by close & re-open
  cy.annotationTrackAppearance('Show graphical display')
  cy.annotationTrackAppearance('Show both graphical and table display')
})

Cypress.Commands.add('loginAsOtherGuest', () => {
  // Session IDs include the token's issued-at time in seconds, so wait to make
  // sure this is a different session from the browser's
  // eslint-disable-next-line cypress/no-unnecessary-waiting
  cy.wait(1100)
  return cy
    .request<{ token: string }>('http://localhost:3999/auth/guest')
    .then(({ body }) => body.token)
})

import { describe, expect, it, jest } from '@jest/globals'

import { openDb } from '../BackendDrivers/LocalDriver/db'

const saveAs = jest.fn<(data: Blob, filename?: string) => void>()
jest.unstable_mockModule('file-saver', () => ({ saveAs }))

const { downloadAssemblyGFF3 } = await import('./DownloadGFF3')

describe('downloadAssemblyGFF3', () => {
  it('saves the GFF3 with file-saver when showSaveFilePicker is missing', async () => {
    expect('showSaveFilePicker' in globalThis).toBe(false)
    const assemblyName = 'exportFallbackAssembly'
    const db = await openDb(assemblyName, ['ctgA'])
    await db.put(
      'features-ctgA',
      {
        _id: 'gene1',
        refSeq: 'ctgA',
        type: 'gene',
        min: 99,
        max: 200,
        strand: 1,
        attributes: { gff_id: ['gene1'], gff_source: ['test'] },
      },
      'gene1',
    )
    db.close()

    await downloadAssemblyGFF3(assemblyName)

    expect(saveAs).toHaveBeenCalledTimes(1)
    const [[blob, fileName]] = saveAs.mock.calls
    expect(fileName).toBe(`${assemblyName}.gff3`)
    expect(blob).toBeInstanceOf(Blob)
    expect(await blob.text()).toBe(
      '##gff-version 3\nctgA\ttest\tgene\t100\t200\t.\t+\t.\tID=gene1\n',
    )
  })

  it('saves nothing when the save dialog is cancelled', async () => {
    saveAs.mockClear()
    Object.assign(globalThis, {
      showSaveFilePicker: () =>
        Promise.reject(new DOMException('cancelled', 'AbortError')),
    })
    try {
      await downloadAssemblyGFF3('exportFallbackAssembly')
    } finally {
      Reflect.deleteProperty(globalThis, 'showSaveFilePicker')
    }

    expect(saveAs).not.toHaveBeenCalled()
  })
})

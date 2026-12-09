import { beforeEach, describe, expect, it, jest } from '@jest/globals'

import { openDb } from '../BackendDrivers/LocalDriver/db'

const saveAs = jest.fn<(data: Blob, filename?: string) => void>()
jest.unstable_mockModule('file-saver', () => ({ saveAs }))

const { downloadAssemblyGFF3 } = await import('./DownloadGFF3')

describe('downloadAssemblyGFF3', () => {
  beforeEach(() => {
    saveAs.mockClear()
  })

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

  it('exports only features, not changes or check results', async () => {
    const assemblyName = 'exportOnlyFeaturesAssembly'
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
    await db.put('changes', {
      typeName: 'LocationEndChange',
      changedIds: ['gene1'],
      assembly: assemblyName,
      changes: [{ featureId: 'gene1', oldEnd: 150, newEnd: 200 }],
    })
    await db.put('checkresults-ctgA', {
      _id: 'check1',
      name: 'CDSCheck',
      ids: ['gene1'],
      refSeq: 'ctgA',
      start: 99,
      end: 200,
      message: 'Missing start codon',
      featureId: 'gene1',
    })
    db.close()

    await downloadAssemblyGFF3(assemblyName)

    expect(saveAs).toHaveBeenCalledTimes(1)
    const [[blob]] = saveAs.mock.calls
    expect(await blob.text()).toBe(
      '##gff-version 3\nctgA\ttest\tgene\t100\t200\t.\t+\t.\tID=gene1\n',
    )
  })
})

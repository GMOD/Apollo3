import { describe, expect, it } from '@jest/globals'

import { strandFromAlignment } from './annotationFromAlignmentRead'

describe('strandFromAlignment', () => {
  it('reads the minimap2 ts tag relative to the read', () => {
    expect(strandFromAlignment({ ts: '+' }, 1)).toBe(1)
    expect(strandFromAlignment({ ts: '-' }, 1)).toBe(-1)
    expect(strandFromAlignment({ ts: '+' }, -1)).toBe(-1)
    expect(strandFromAlignment({ ts: '-' }, -1)).toBe(1)
  })

  it('reads XS and TS as the genomic strand', () => {
    expect(strandFromAlignment({ XS: '-' }, 1)).toBe(-1)
    expect(strandFromAlignment({ XS: '+' }, -1)).toBe(1)
    expect(strandFromAlignment({ TS: '-' }, 1)).toBe(-1)
  })

  it('prefers ts over XS', () => {
    expect(strandFromAlignment({ ts: '-', XS: '-' }, -1)).toBe(1)
  })

  it('falls back to the alignment strand without strand tags', () => {
    expect(strandFromAlignment({}, -1)).toBe(-1)
    expect(strandFromAlignment({ XS: '?' }, 1)).toBe(1)
  })
})

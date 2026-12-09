# Tutorials

Each worked example is a complete annotation task, from reading the evidence to
exporting the finished gene model as GFF3, using the data on this site:

- [Annotating a missing gene](./missing_gene.md): build a _Trichuris trichiura_
  gene from a StringTie transcript assembled from Iso-Seq reads, guided by its
  orthologs in two related species.
- [Correcting a gene model](./gene_model_correction.md): fix a misplaced splice
  site in a published _T. trichiura_ model that truncates its protein.
- [Adding an alternative first exon](./alternative_first_exon.md): add an
  _IFT25_ transcript with an alternative first exon, supported by long reads and
  CAGE.
- [Adding a new first exon to _GAP43_](./gap43_first_exon.md): add a brain
  transcript of _GAP43_ that GENCODE and RefSeq lack. Its new first exon
  replaces the start codon, so the transcript has no CDS.
- [Correcting an exon boundary](./exon_boundary.md): fix a splice site in an
  _Onchocerca volvulus_ gene in the six-frame display, for users who know
  Artemis.
- [Annotating with proteomics data in _Trichuris trichiura_](./peptide_evidence.md):
  peptides from a related whipworm show that one gene is missing most of its
  protein and point to a gene the annotation lacks. Rebuild both.
- [Annotating a gene in the human pangenome](./pangenome_duplication.md): on one
  human haplotype, part of _RAD52_ is duplicated. Build the gene from a
  StringTie transcript assembled from long reads, where the annotations carried
  over from the reference miss it.

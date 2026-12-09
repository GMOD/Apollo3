# Tutorials

Each tutorial is a complete annotation task, from reading the evidence to
exporting the finished gene model as GFF3. They run in your browser on demo
data, so there is nothing to install.

If you are new to Apollo, start with
[Annotate a missing gene](./missing_gene.md).

- [Annotate a missing gene](./missing_gene.md): build a _Trichuris trichiura_
  gene from a StringTie transcript assembled from Iso-Seq reads, guided by its
  orthologs in two related species.
- [Correct a gene model](./gene_model_correction.md): fix a misplaced splice
  site in a published _T. trichiura_ model that truncates its protein.
- [Add an alternative first exon](./alternative_first_exon.md): add an _IFT25_
  transcript with an alternative first exon, supported by long reads and CAGE.
- [Add a transcript without a coding sequence](./gap43_first_exon.md): add a
  brain transcript of _GAP43_ that GENCODE and RefSeq lack. Its new first exon
  replaces the start codon, so the transcript has no CDS.
- [Fix an exon boundary in the six-frame display](./exon_boundary.md): fix a
  splice site in an _Onchocerca volvulus_ gene in the six-frame display, for
  users who know Artemis.
- [Annotate genes using peptide evidence](./peptide_evidence.md): peptides from
  a related whipworm show that one gene is missing most of its protein and point
  to a gene the annotation lacks. Rebuild both.
- [Annotate a duplicated gene on a pangenome haplotype](./pangenome_duplication.md):
  on one human haplotype, part of _RAD52_ is duplicated. Build the gene from a
  StringTie transcript assembled from long reads, where the annotations carried
  over from the reference miss it.

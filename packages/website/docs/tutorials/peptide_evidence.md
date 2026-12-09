---
sidebar_position: 6
---

import { paperDemoUrls } from '@site/src/demoUrls'

# Use peptides to rebuild a truncated gene and find a missing one

![Proteins are digested into peptides, and a mass spectrometer measures them](peptide_workflow.svg)

This tutorial uses proteomics data, peptides identified by mass spectrometry, to
fix gene models in the whipworm _Trichuris trichiura_.

- **The data:** peptides from a related whipworm, _T. muris_, placed on the _T.
  trichiura_ genome.
- **What they show:** the WormBase model of TTRE1953 has only the last third of
  the protein, and the peptides fall in the part it leaves out. They also point
  to a gene the annotation lacks entirely.

You rebuild both genes in Apollo and export them as GFF3.

![The rebuilt TTRE1953 in the Annotations track, above the WormBase model, the StringTie transcripts, the aligned T. muris protein, the peptides and the RNA-seq coverage](peptide_ttre1953_final.png)

In this tutorial you will learn to:

- use peptides to find sequence that a gene model leaves out
- rebuild a truncated gene from an assembled transcript
- create a missing gene from an aligned protein

<a href={paperDemoUrls.truncatedGenePeptides}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

Edits stay in your browser. **Apollo → Undo** reverts the last one.

## 1. Find the peptides outside TTRE1953

![The starting view, with the WormBase model of TTRE1953 and the peptides to its left marked](peptide_ttre1953_start.png)

- **WormBase genes:** TTRE1953 covers the right end of the view.
- **Peptides:** every peptide lies to the left of the WormBase model, in
  sequence the model leaves out.
- **Aligned protein:** the _T. muris_ ortholog TMUE_3000012370 aligns across the
  peptides and the whole WormBase model.
- **StringTie transcripts:** transcripts assembled from the RNA-seq reads below
  join the exons under the peptides to the WormBase exons. The top one,
  STRG.1.1, has the same introns as the aligned protein and two more exons at
  its 5′ end.
- **RNA-seq:** one library from adult worms. Reads that splice across the exons
  under the peptides let StringTie join them to the WormBase exons.
- **What RNA-seq leaves open:** these reads cannot show whether the exons under
  the peptides and the WormBase exons belong to one gene or two, or where the
  start codon is. The peptides and the aligned protein answer that.

## 2. Turn STRG.1.1 into an annotation

STRG.1.1 is a transcript that StringTie assembled from RNA-seq reads. It covers
both the peptides and the WormBase gene TTRE1953.

- Right-click the top transcript in **StringTie transcripts (ERR1200730)** and
  select **Create Apollo annotation**.
- In the dialog, clear the boxes for **STRG.1.2** and **STRG.1.3**, and keep
  **STRG.1** and **STRG.1.1**.
- Click **Create**.

![The Create Apollo Annotation dialog with the gene STRG.1 and the transcript STRG.1.1 selected](peptide_ttre1953_dialog.png)

## 3. Translate the transcript

Add a coding sequence and see whether the protein now includes the peptides.

- Right-click your transcript in **Annotations (Trichuris trichiura)** and
  select **mRNA → Add coding sequence**.
- Keep **Calculate longest open reading frame** and click **Submit**.
- Right-click the transcript, select **mRNA → Open transcript editor** and open
  the **Translation** section.

What to notice:

- **Protein:** the translation runs from an **M** to a stop codon and is about
  three times as long as the WormBase protein, which matches its last part.
- **Start codon:** the first two coding exons have no peptide and no aligned
  protein, so they are the least certain part of the model.

## 4. Name your rebuilt gene

Your annotation still has the names and IDs that StringTie gave it. Give it the
WormBase ones.

- Right-click your transcript, select **mRNA → Open transcript editor** and open
  **Attributes**.
- Use the **⋯** menus to delete **ID** and **\_id**, and to edit **Name** to
  `TTRE1953_t1`.
- Right-click the transcript and select **gene → Open feature details**.
- Delete **ID** and edit **Name** to `TTRE1953`.

Leave **source**, which becomes the source column of the GFF3.

## 5. Check your gene and export it

Run Apollo's checks, then download your gene as GFF3.

- Close the panel on the right.
- Open the **⋮** menu beside **Annotations (Trichuris trichiura)** and select
  **View Check Results**.
- Confirm that the one message is
  `Unexpected 5′ splice site ... Expected: GT, got: GC`, and click **Close**.
- Open the **⋮** menu beside **Annotations (Trichuris trichiura)** again, select
  **Export annotations** and click **Download**.

- **GC intron:** the orange **!** marks an intron that starts with GC, which the
  RNA-seq reads splice. Apollo's check accepts only GT, so keep the intron and
  ignore the warning.

## 6. Build a missing gene from an aligned protein

A second _T. trichiura_ locus has peptides and an aligned _T. muris_ protein
where **WormBase genes** has no model.

<a href={paperDemoUrls.missingGenePeptides}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

![The second locus, with the aligned T. muris protein marked](peptide_missing_gene_evidence.png)

- **Evidence:** TMUE_3000011388, marked in red, aligns where **WormBase genes**
  is empty. The peptides, the phyloP conservation and the RNA-seq coverage below
  it line up with its exons.
- **Thin RNA-seq:** few reads splice across the intron of this gene, so the main
  support for this gene is the peptides and the conservation.

To build the gene:

- Right-click **TMUE_3000011388** in **T. muris proteins (miniprot)**, select
  **Create Apollo annotation**, and click **Create**.
- Right-click the new gene in **Annotations (Trichuris trichiura)** and select
  **mRNA → Open transcript editor**. In **Attributes**, use each **⋯** menu to
  delete **score**, **rank**, **identity**, **positive**, **Target** and **ID**,
  and to edit **Name** to `TMUE_3000011388-like`.
- Right-click the gene, select **CDS → Open feature details**, and delete
  **score**, **rank**, **identity**, **Target** and **Name**.
- Right-click the gene, select **gene → Open feature details**, and set **name**
  and **gene_name** to `TMUE_3000011388-like`.
- Open the **⋮** menu beside **Annotations (Trichuris trichiura)**, select
  **View Check Results**, confirm the table is empty and click **Close**.
- Open the **⋮** menu again, select **Export annotations** and click
  **Download**.

![The finished gene model above the evidence](peptide_missing_gene_final.png)

- **Already coding:** Apollo makes an exon from each aligned segment and a
  coding sequence across both, so there is no coding sequence to add.
- **Alignment attributes:** the attributes you deleted describe the miniprot
  alignment, and Apollo would export them with the gene.

## Learn how the peptides were mapped

The peptide track was made outside Apollo, and the demo loads it ready to use.

- **Spectra:** two public _Trichuris muris_ proteomics datasets of secreted
  proteins and vesicles (PRIDE PXD006344 and PXD008387), searched against the
  _T. muris_ proteins with Comet.
- **Placement:** each _T. muris_ protein was aligned to the _T. trichiura_
  genome with miniprot, and each of its peptides was placed on the genome
  through that alignment.
- **Exact matches:** the **T. muris peptides** track keeps the peptides whose
  sequence _T. trichiura_ encodes at that place. Each label gives the peptide
  and its number of spectra.
- **What a match shows:** _T. trichiura_ encodes the same peptide in the same
  reading frame. The spectra come from _T. muris_, so they do not show that _T.
  trichiura_ makes the protein.

## Test both genes further

The analyses in this section were run on the exported models outside Apollo, and
each screenshot opens its result in JBrowse.

| TTRE1953                                                                                                                                                                                                                                                                                                                                                       | Missing gene                                                                                                                                                                                                                                                              |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [![The rebuilt TTRE1953 with the T. muris peptides, phyloP conservation and RNA-seq](peptide_evidence_followup_ttre1953.png)](https://jbrowse.org/demos/trich/live/ttre1953.html)                                                                                                                                                                              | [![The new transthyretin-like gene with its peptides, conservation and RNA-seq](peptide_evidence_followup_ttr_like.png)](https://jbrowse.org/demos/trich/live/ttr_like.html)                                                                                              |
| RNA-seq reads splice at every intron of the rebuilt model, including the GC intron. One peptide spans an intron, so the protein data confirm that splice too. In a phyloP alignment of 16 Trichinellida genomes, the added exons are as conserved as the WormBase ones. [Open TTRE1953 with its evidence.](https://jbrowse.org/demos/trich/live/ttre1953.html) | The new gene has a transthyretin-like domain (Pfam), like its neighbour TTRE3906. The two genes have different _T. muris_ orthologs, so they are old paralogs. [Open it with its peptides, conservation and RNA-seq.](https://jbrowse.org/demos/trich/live/ttr_like.html) |

The same peptide scan finds about two dozen other _T. trichiura_ loci where the
annotation leaves out sequence that encodes a _T. muris_ peptide.

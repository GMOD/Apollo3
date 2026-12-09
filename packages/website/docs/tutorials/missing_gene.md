---
sidebar_position: 1
---

import { paperDemoUrls } from '@site/src/demoUrls'

# Annotate a whipworm gene that WormBase is missing

Every whipworm and _Trichinella_ annotation in WormBase ParaSite has this gene
except the one for _T. trichiura_, and the gene predictors AUGUSTUS and Helixer
miss it there too.

This tutorial builds the _T. trichiura_ gene from a transcript that StringTie
assembled from Iso-Seq reads and exports it as GFF3.

![The finished T. trichiura gene in the Annotations track, above an empty WormBase genes track, the StringTie transcript and T. suis protein that match it, an empty Helixer track, a different AUGUSTUS gene and the Iso-Seq reads](missing_gene_final.png)

In this tutorial you will learn to:

- turn an assembled transcript into an Apollo annotation
- drag an exon end to a start codon
- add a coding sequence, name the gene and export it as GFF3

<a href={paperDemoUrls.missingGene}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

Edits stay in your browser. **Apollo → Undo** reverts the last one.

## 1. Turn the StringTie transcript into an annotation

Start from a transcript assembled from long reads, so you have little left to
edit.

![The starting view, with the StringTie transcript marked](missing_gene_start.png)

- **Flipped view:** the gene is on the reverse strand, so the view is flipped
  and the gene reads from left to right.
- **Evidence:** **WormBase genes** is empty. The StringTie transcript, assembled
  from the Iso-Seq reads, and the aligned _T. suis_ protein D918_05905 have the
  same three exons, and the reads are all spliced the same way.
- **Gene predictors:** Helixer finds no gene here, and AUGUSTUS predicts a
  different one that skips the first exon.

To make the model:

- Right-click the transcript boxed in red in the **StringTie (Iso-Seq reads)**
  track and select **Create Apollo annotation**.
- Keep **STRG.1** and **STRG.1.1** selected and click **Create**.

A gene with one transcript appears in **Annotations (Trichuris trichiura)**. It
is gray because it has no coding sequence yet.

## 2. Drag the first exon to the start codon

The StringTie transcript begins just short of a start codon. Extend its first
exon to include it.

- Scroll down to the second view, which shows the 5′ end of your transcript base
  by base.

![The 5′ end of the transcript, with the start codon marked](missing_gene_five_prime.png)

- **Translation rows:** the reference sequence track draws the reading frames of
  this gene's strand above the bases, with stop codons in red.
- **Start codon:** the top row has an **M**, marked in red, just left of where
  the transcript ends. No read contains this codon, so the start is inferred and
  the model has no 5′ UTR.

To move the end of the exon:

- Move the pointer over the left end of the transcript, where it changes to a
  resize cursor.
- Drag the end left until the readout by the pointer shows `22211096`, the first
  base of the **M**.

![The transcript after the drag, starting at the M](missing_gene_extended.png)

- Right-click the transcript and select **mRNA → Open transcript editor**.
- Check that the first row of the **Exons** table starts at `22211096`. You can
  also make the edit by typing the coordinate there.

The transcript and its gene now start at the first base of the **M**.

## 3. Translate the transcript

Add a coding sequence so that Apollo can show the protein your transcript
encodes.

- Right-click the transcript in the second view and select **mRNA → Add coding
  sequence**.
- Keep **Calculate longest open reading frame** and click **Submit**.
- In the transcript editor, open the **Translation** section.

What changes:

- **Frame colors:** the transcript is no longer gray. Apollo colors the coding
  part of each exon by its reading frame.
- **Protein:** the translation runs from the **M** to a stop codon and is as
  long as the _T. suis_ protein.

## 4. Name your new gene

Your annotation still has the names and IDs that StringTie gave it. Replace them
with your own.

- Right-click your transcript, select **mRNA → Open transcript editor** and open
  the **Attributes** section.
- Use the **⋯** menus to delete **ID** and **\_id**, and to edit **Name** to a
  name that follows your project's convention, such as `D918_05905-like`.
- Right-click your transcript and select **gene → Open feature details**.
- Delete the gene's **ID** and edit its **Name** to the name you gave the
  transcript.

Leave **source**, which becomes the source column of the GFF3.

## 5. Check your gene and export it

- Close the panel on the right and scroll back up to the first view.
- Open the **⋮** menu beside **Annotations (Trichuris trichiura)** and select
  **View Check Results**.
- Check that the table is empty, and click **Close**.
- Open the **⋮** menu beside **Annotations (Trichuris trichiura)** again, select
  **Export annotations**, and click **Download**.

## Confirm that the gene is real

The analyses in this section were run on the exported model outside Apollo, and
each screenshot opens its result in JBrowse.

| Conserved exons                                                                                                                                                                                                                                                                                                                         | Codon pattern                                                                                                                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [![The finished model above its conservation across four whipworm species, averaged over each exon and intron and then base by base](missing_gene_followup_tracks.png)](https://jbrowse.org/demos/trich/live/missing_conserved.html)                                                                                                    | ![Bar charts of the averaged conservation, and of conservation at the first, second and third letter of each codon](missing_gene_followup_conservation.png)                                     |
| In a phyloP alignment of four whipworm species, each exon of the model is more conserved than either intron. The DNA just upstream of the start codon is conserved too, and has a TATA box in all four species, where a promoter would be. [Open the conservation tracks.](https://jbrowse.org/demos/trich/live/missing_conserved.html) | Inside the exons, the third letter of each codon is the least conserved. That letter can usually change without changing the protein, which is the pattern expected of protein-coding sequence. |

| Orthologs                                                                                                                                                                                           |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [![The curated protein aligned with five orthologs, all starting at the same methionine](missing_gene_followup_orthologs.png)](https://jbrowse.org/demos/trich/live/fig3_order_msa.html)            |
| The annotations of related species have this gene, and in a FAMSA alignment their proteins start at the same **M**. [Open the alignment.](https://jbrowse.org/demos/trich/live/fig3_order_msa.html) |

| DNA alignment to relatives                                                                                                                                                                                                                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [![The curated model beside the T. muris and T. suis genes, joined by TBLASTX matches](missing_gene_followup_synteny.png)](https://jbrowse.org/demos/trich/live/multiway.html)                                                                                               |
| TBLASTX matches join the locus to the _T. muris_ and _T. suis_ genes, which shows that the DNA is shared. The reads and the aligned protein in the steps above show that it holds a gene. [Open the three-species view.](https://jbrowse.org/demos/trich/live/multiway.html) |

A second missing gene, built from an aligned protein and supported by peptides,
is in the [peptide tutorial](./peptide_evidence.md).

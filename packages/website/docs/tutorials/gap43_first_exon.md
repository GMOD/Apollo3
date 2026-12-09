---
sidebar_position: 4
---

import { paperDemoUrls } from '@site/src/demoUrls'

# Add a non-coding brain transcript to human GAP43

In this tutorial you add a transcript of the human gene _GAP43_ that the
reference annotations lack. Brain long reads and CAGE show a first exon far
upstream of the annotated one. The new exon replaces the exon with the start
codon, so you annotate the transcript without a CDS and export it as GFF3.

- **Missing from the reference annotations:** neither GENCODE, including its
  long-read TAGENE transcripts, nor RefSeq has this exon. The **Ensembl genes**
  track is release 115 without the TAGENE transcripts.
- **No protein:** the first start codon of the new transcript opens a short ORF
  that ends inside the new exon, and no later start codon opens the GAP43
  reading frame.
- **Coding gene, transcript without a CDS:** in GENCODE such a transcript has
  the biotype `protein_coding_CDS_not_defined`, and in Ensembl's GFF3 it has the
  type `transcript`.
- **The approach:** copy the MANE Select transcript, GAP43-201, delete the
  copy's CDS, make it a `transcript` and type the new first exon into its exon
  table.

![The whole window with the new transcript highlighted in the third row of the Annotations track. Its first exon, in a red box at the left, lies far upstream of the first exon of the other two transcripts, above the long reads and CAGE tags that start there.](gap43_first_exon_final.png)

In this tutorial you will learn to:

- delete a coding sequence and change the type of a feature
- move an exon by typing its coordinates
- set the name and biotype, and export the result as GFF3

<a href={paperDemoUrls.gap43FirstExon}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

Edits stay in your browser. **Apollo → Undo** reverts the last one.

## 1. Spot the upstream first exon

Look for reads that start far from the annotated first exon of _GAP43_.

![The starting view, with both first exons of GAP43. A red box runs down the PacBio, ONT and CAGE forward tracks around a group of read starts and a CAGE cluster at the left; the annotated first exon and its larger CAGE cluster are at the right edge.](gap43_first_exon_evidence.png)

- **Annotated first exon:** at the right edge, GAP43-201 and GAP43-202 in
  **Annotations (Homo sapiens)** start in one first exon, where most reads and
  CAGE tags start.
- **Upstream reads:** in both RNA-seq tracks, a smaller group of reads starts in
  the red box, far left of the annotated first exon. Their lines run to the
  right edge, because they are spliced to exon 2 of the gene.
- **CAGE forward:** a cluster of transcription start sites lies where the reads
  in the red box begin.
- **Ensembl genes:** no annotated transcript starts in the red box.
- **Too much data:** if a read track shows a **Force load** button, click it.

## 2. Duplicate GAP43-201

Your new transcript shares all but its first exon with GAP43-201, so start from
a copy of it.

- Right-click the first exon of the top transcript in **Annotations (Homo
  sapiens)** and point to **mRNA**, whose submenu header reads GAP43-201.
- Select **Duplicate feature**.
- Click **Yes**.

![The whole window with the right-click menu open on the first exon of GAP43-201. The mRNA submenu is open and Duplicate feature, its last item, is highlighted.](gap43_first_exon_menu.png)

- **Where the copy is:** your copy of GAP43-201 is highlighted, in the third row
  of the **Annotations** track.

## 3. Delete the coding sequence

Remove the protein-coding part of your copy of GAP43-201.

- Enter `3:115623400..115623800` in the location box.
- Right-click the yellow coding part of your copied transcript, in the third
  row, and point to **CDS**.
- Select **Delete feature** and click **Yes**.

![The first exon of GAP43 at base level, with the right-click menu open on the yellow coding part of the third row. The CDS submenu is open and Delete feature is highlighted.](gap43_first_exon_cds.png)

- **Why delete it:** your transcript will use a different first exon, one
  without the start codon, so it cannot make the GAP43 protein.

## 4. Change the feature type to transcript

An mRNA codes for a protein. Yours does not, so label it a plain transcript.

- Right-click your copied transcript, in the third row, and select **mRNA → Open
  feature details**.
- In **Type**, type `transcript` and press Enter.
- Close the drawer.

![The whole window with the Apollo feature details drawer open at the right. A red box marks its Type box, which reads transcript, above the copied attributes.](gap43_first_exon_type.png)

- **The suggestions under Type:** the list offers parts of an mRNA, such as
  `transcript_region`. Type the word in full instead of picking one.

## 5. Type in the new exon's coordinates

Replace the first exon of your transcript with the upstream one that the reads
show.

- Right-click your copied transcript, in the third row, and select **transcript
  → Open transcript editor**.
- In the first row of **Exons**, replace the start, `115623510`, with
  `115605272` and press Enter.
- Replace the end of that row, `115623719`, with `115605414` and press Enter.

![The whole window with the transcript editor open at the right. A red box marks the first row of the Exons table, which reads 115605272 and 115605414 with a green GT beside it. In the track, the third row no longer has an exon here.](gap43_first_exon_moved.png)

- **Why type:** the new exon is about 18 kb away, too far to drag.
- **GT:** the green **GT** beside the row means the intron after the new exon
  starts with a valid donor site.

## 6. Name your new transcript

Set the name and biotype in the transcript editor.

- Open **Attributes** in the transcript editor.
- Open the **⋯** menu beside **Name**, select **Edit**, enter `GAP43-new` and
  click **Update**.
- Open the **⋯** menu beside **biotype**, select **Edit**, enter
  `protein_coding_CDS_not_defined` and click **Update**.
- Open the **⋯** menu beside **transcript_id** and select **Delete**.

![The transcript editor with a red box around the Name attribute, GAP43-new, and the biotype attribute, protein_coding_CDS_not_defined.](gap43_first_exon_named.png)

- **Why change these:** your transcript copied its `transcript_id` and biotype
  from GAP43-201, and neither describes it.

## 7. Check your transcript and export it

- Close the transcript editor.
- Enter `3:115600001..115725000` in the location box.
- Open the **⋮** menu beside **Annotations (Homo sapiens)** and select **View
  Check Results**.
- Click **Close**.
- Open the **⋮** menu beside **Annotations (Homo sapiens)** again, select
  **Export annotations** and click **Download**.

![The whole GAP43 gene, with the new transcript highlighted in the third row of the Annotations track and its first exon in a red box at the left end. Junction arcs in the PacBio and ONT tracks join the new exon to exon 2.](gap43_first_exon_overview.png)

- **Junction arcs:** arcs from the long reads join your new first exon to
  exon 2.
- **The gene grows:** Apollo extends GAP43 to the new first exon, so the
  exported gene starts there.
- **Check results:** the table is empty when every transcript passes Apollo's
  checks, as here.

## Test whether the new exon is coding

The analyses in this section were run on the exported model outside Apollo, and
each screenshot of JBrowse opens its view.

| Reads at the new exon                                                                                                                                                                                   | Coding potential                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [![The new first exon at base level, with PacBio and ONT reads starting in it and a CAGE peak under their starts](gap43_first_exon_followup_exon.png)](https://jbrowse.org/demos/trich/live/gap43.html) | [![The whole gene with the new transcript, PacBio reads, Ribo-seq and PhyloCSF forward tracks](gap43_first_exon_followup_coding.png)](https://jbrowse.org/demos/trich/live/gap43_coding.html)                                                                                            |
| The reads start under a CAGE peak, and the junction arcs count the reads spliced from the new exon to exon 2. [Open the new exon with its reads.](https://jbrowse.org/demos/trich/live/gap43.html)      | Ribo-seq has no footprints on the new exon, and its PhyloCSF scores stay below 0 in all three frames, while the coding exons have both, so the evidence supports annotating it without a CDS. [Open the gene with those tracks.](https://jbrowse.org/demos/trich/live/gap43_coding.html) |

| Brain regions in GTEx                                                                                                                                                            |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![The share of GTEx samples with a short read spliced from the new exon to exon 2, by brain region and for all other tissues together](gap43_first_exon_followup_tissues.png)    |
| In GTEx short-read RNA-seq, reads spliced from the new exon to exon 2 come almost only from cortex samples. Even there, they are a small share of the reads spliced into exon 2. |

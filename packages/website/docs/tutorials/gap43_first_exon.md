---
sidebar_label: Add a non-coding transcript
sidebar_position: 4
---

import { paperDemoUrls } from '@site/src/demoUrls'

# Add a non-coding brain transcript to human GAP43

In the brain, some _GAP43_ transcripts start far upstream, in an exon that
GENCODE and RefSeq lack. It replaces the usual first exon, which holds the start
codon, so you annotate the transcript without a coding sequence.

![The new transcript in the third row of the Annotations track, with its first exon boxed in red far upstream of where the Ensembl genes track shows GAP43 starting](gap43_first_exon_final.png)

<a href={paperDemoUrls.gap43FirstExon}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

Edits stay in your browser. **Apollo → Undo** reverts the last one.

## 1. Spot the upstream first exon

The red box marks long reads and CAGE tags (transcription start sites) far
upstream of the annotated first exon, at the right.

In each RNA-seq track, grey peaks show where reads align. Each arc below them is
a splice from one exon to another, labeled with the number of reads that make
it. Arcs with fewer than 20 reads are hidden. Here, the arcs from the boxed
reads run off to the right, where they join exon 2.

![The starting view, with both first exons of GAP43. A red box runs down the PacBio, ONT and CAGE forward tracks around a group of read starts and a CAGE cluster at the left; the annotated first exon and its larger CAGE cluster are at the right edge.](gap43_first_exon_evidence.png)

## 2. Duplicate GAP43-201

- In the **Annotations (Homo sapiens)** track, right-click the first exon of the
  top transcript and point to **mRNA** (GAP43-201).
- Select **Duplicate feature** and click **Yes**.

![The whole window with the right-click menu open on the first exon of GAP43-201. The mRNA submenu is open and Duplicate feature, its last item, is highlighted.](gap43_first_exon_menu.png)

Your copy appears in the third row.

## 3. Delete the coding sequence

- Enter `3:115623400..115623800` in the location box.
- Right-click the yellow coding part of your copy (third row) and point to
  **CDS**.
- Select **Delete feature** and click **Yes**.

![The first exon of GAP43 at base level, with the right-click menu open on the yellow coding part of the third row. The CDS submenu is open and Delete feature is highlighted.](gap43_first_exon_cds.png)

## 4. Change the feature type to transcript

- Right-click your copy and select **mRNA → Open feature details**.
- In **Type**, type `transcript` in full and press Enter. Do not pick a
  suggestion such as `transcript_region`.
- Close the drawer.

![The whole window with the Apollo feature details drawer open at the right. A red box marks its Type box, which reads transcript, above the copied attributes.](gap43_first_exon_type.png)

## 5. Type in the new exon's coordinates

- Right-click your copy and select **transcript → Open transcript editor**.
- In the first row of **Exons**, change the start to `115605272` and press
  Enter.
- Change the end of that row to `115605414` and press Enter.

![The whole window with the transcript editor open at the right. A red box marks the first row of the Exons table, which reads 115605272 and 115605414 with a green GT beside it. In the track, the third row no longer has an exon here.](gap43_first_exon_moved.png)

## 6. Name your new transcript

In the transcript editor, expand **Attributes** and use the **⋯** menus to:

- set **Name** to `GAP43-new`
- set **biotype** to `protein_coding_CDS_not_defined`
- delete **transcript_id**

![The transcript editor with a red box around the Name attribute, GAP43-new, and the biotype attribute, protein_coding_CDS_not_defined.](gap43_first_exon_named.png)

## 7. Check your transcript and export it

- Close the transcript editor.
- Enter `3:115600001..115725000` in the location box.
- Open the **⋮** menu beside **Annotations (Homo sapiens)** and select **View
  Check Results**. The table should be empty. Click **Close**.
- In the same **⋮** menu, select **Export annotations** and click **Download**.

![The whole GAP43 gene, with the new transcript highlighted in the third row of the Annotations track and its first exon in a red box at the left end. Junction arcs in the PacBio and ONT tracks join the new exon to exon 2.](gap43_first_exon_overview.png)

## Why this model is right

These analyses were run outside Apollo.

**Long reads start at a CAGE peak in the new exon.**

[![The new first exon at base level, with PacBio and ONT reads starting in it and a CAGE peak under their starts](gap43_first_exon_followup_exon.png)](https://jbrowse.org/demos/trich/live/gap43.html)

**The new exon has no ribosome footprints or coding conservation.**

[![The whole gene with the new transcript, PacBio reads, Ribo-seq and PhyloCSF forward tracks](gap43_first_exon_followup_coding.png)](https://jbrowse.org/demos/trich/live/gap43_coding.html)

<details>
<summary>More evidence</summary>

**It is used almost only in brain cortex**, and even there by few reads.

![The share of GTEx samples with a short read spliced from the new exon to exon 2, by brain region and for all other tissues together](gap43_first_exon_followup_tissues.png)

</details>

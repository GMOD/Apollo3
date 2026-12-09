---
sidebar_label: Add a missing gene
sidebar_position: 1
---

import { paperDemoUrls } from '@site/src/demoUrls'

# Annotate a whipworm gene that WormBase is missing

Related species all have this gene, but the _Trichuris trichiura_ annotation
does not. Build it from long reads.

![The finished T. trichiura gene in the Annotations track, above an empty WormBase genes track, the StringTie transcript and T. suis protein that match it, an empty Helixer track, a different AUGUSTUS gene and the Iso-Seq reads](missing_gene_final.png)

<a href={paperDemoUrls.missingGene}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

Edits stay in your browser. **Apollo → Undo** reverts the last one.

## 1. Turn the StringTie transcript into an annotation

- Right-click the boxed transcript in **StringTie (Iso-Seq reads)** and select
  **Create Apollo annotation**.
- Keep **STRG.1** and **STRG.1.1** selected and click **Create**.

![The starting view, with the StringTie transcript marked](missing_gene_start.png)

A gray (not yet coding) gene appears in the **Annotations** track. The view is
flipped, because the gene is on the reverse strand.

## 2. Drag the first exon to the start codon

The transcript stops just short of a start codon, the **M** boxed below.

- Scroll down to the second view, which is zoomed in on the start of the gene.
- Point at the left end of the transcript until you see a resize arrow, then
  drag until the readout shows `22211096`.

![The 5′ end of the transcript, with the start codon marked](missing_gene_five_prime.png)

![The transcript after the drag, starting at the M](missing_gene_extended.png)

## 3. Translate the transcript

- Right-click your transcript and select **mRNA → Add coding sequence**.
- Keep **Calculate longest open reading frame** and click **Submit**.

The coding parts of the exons turn from gray to colored.

## 4. Name your new gene

- Right-click your transcript and select **mRNA → Open transcript editor**.
- Expand **Attributes**, then use the **⋯** menus to delete the copied StringTie
  IDs (**ID** and **\_id**), and set **Name** to `D918_05905-like`.
- Right-click the transcript and select **gene → Open feature details**.
- Delete **ID** and set **Name** to `D918_05905-like`.

## 5. Check your gene and export it

- Close the right panel and scroll back to the top view.
- Open the **⋮** menu beside **Annotations (Trichuris trichiura)** and select
  **View Check Results**. The table should be empty. Click **Close**.
- In the same **⋮** menu, select **Export annotations** and click **Download**.

## 6. Load your exported gene as a track

The alignment viewer works on ordinary gene tracks, so reopen your export as
one.

- Select **Tools → Plugin store** and install **MsaView**.
- Select **File → Open track**, click **File** under **Main file**, choose your
  GFF3 and click **Add**.
- Right-click the gene in this new track and point to **Launch**.

![The exported gene open as a new track, with its right-click menu open on Launch](missing_gene_view_launch.png)

## 7. Align your protein with its relatives

- Download
  <a href="/tutorials/missing_gene/missing_gene_orthologs.aln.fa" download>the
  alignment of related proteins</a>.
- Right-click the gene in your exported track and select **Launch → MSA
  view...**.
- On the **Manual upload** tab, choose the file and click **Submit**.

Your protein (top row) starts where its relatives do:

![The gene beside an alignment in which five of six proteins start at the same methionine](missing_gene_view_alignment.png)

## Why this model is right

These analyses were run outside Apollo.

**The exons are more conserved than the introns** across four whipworm species.

[![The finished model above its conservation across four whipworm species, averaged over each exon and intron and then base by base](missing_gene_followup_tracks.png)](https://jbrowse.org/demos/trich/live/missing_conserved.html)

**Five of six related proteins start at the same methionine.**

[![The curated protein aligned with five orthologs, five of the six starting at the same methionine](missing_gene_followup_orthologs.png)](https://jbrowse.org/demos/trich/live/fig3_order_msa.html)

<details>
<summary>More evidence</summary>

**The third letter of each codon varies most**, as expected of coding DNA.

![Bar charts of the averaged conservation, and of conservation at the first, second and third letter of each codon](missing_gene_followup_conservation.png)

**The DNA matches the genes in _T. muris_ and _T. suis_.**

[![The curated model beside the T. muris and T. suis genes, joined by TBLASTX matches](missing_gene_followup_synteny.png)](https://jbrowse.org/demos/trich/live/multiway.html)

</details>

Next: [find another missing gene using peptides](./peptide_evidence.md).

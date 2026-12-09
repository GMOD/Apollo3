---
sidebar_label: Use peptide evidence
sidebar_position: 6
---

import { paperDemoUrls } from '@site/src/demoUrls'

# Use peptides to rebuild a truncated gene and find a missing one

Protein fragments (peptides) from the mouse whipworm _T. muris_ match places in
the human whipworm genome where WormBase has only part of a gene, or none. Use
them to fix one gene and add another.

![The rebuilt TTRE1953 in the Annotations track, above the WormBase model, the StringTie transcripts, the aligned T. muris protein, the peptides and the RNA-seq coverage](peptide_ttre1953_final.png)

<a href={paperDemoUrls.truncatedGenePeptides}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

Edits stay in your browser. **Apollo → Undo** reverts the last one.

## 1. Find the peptides outside TTRE1953

![Proteins are digested into peptides, and a mass spectrometer measures them](peptide_workflow.svg)

Every peptide (boxed) lies outside the WormBase model of TTRE1953. The aligned
protein and the StringTie transcripts span both.

![The starting view, with the WormBase model of TTRE1953 and the peptides to its left marked](peptide_ttre1953_start.png)

## 2. Turn STRG.1.1 into an annotation

- Right-click the top transcript in **StringTie transcripts (ERR1200730)** and
  select **Create Apollo annotation**.
- Untick **STRG.1.2** and **STRG.1.3**, then click **Create**.

![The Create Apollo Annotation dialog with the gene STRG.1 and the transcript STRG.1.1 selected](peptide_ttre1953_dialog.png)

## 3. Translate the transcript

- Right-click your transcript in the **Annotations** track and select **mRNA →
  Add coding sequence**.
- Keep **Calculate longest open reading frame** and click **Submit**.

The protein is now about three times as long as the WormBase one. Its start is
the least certain part, with no peptide to support it.

## 4. Name your rebuilt gene

- Right-click your transcript and select **mRNA → Open transcript editor**.
- Expand **Attributes**, then use the **⋯** menus to delete the copied StringTie
  IDs (**ID** and **\_id**), and set **Name** to `TTRE1953_t1`.
- Right-click the transcript and select **gene → Open feature details**.
- Delete **ID** and set **Name** to `TTRE1953`.

## 5. Check your gene and export it

- Close the right panel.
- Open the **⋮** menu beside **Annotations (Trichuris trichiura)** and select
  **View Check Results**. The one message, a GC splice site, is expected because
  the reads support it. Click **Close**.
- In the same **⋮** menu, select **Export annotations** and click **Download**.

## 6. Build a missing gene from an aligned protein

At a second site, peptides and a _T. muris_ protein line up where WormBase has
no gene.

<a href={paperDemoUrls.missingGenePeptides}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

![The second locus, with the aligned T. muris protein marked](peptide_missing_gene_evidence.png)

### Create the gene

- Right-click **TMUE_3000011388** in **T. muris proteins (miniprot)**, select
  **Create Apollo annotation** and click **Create**.

### Remove the alignment details it copied

- Right-click the new gene and select **mRNA → Open transcript editor**. Expand
  **Attributes**, delete **score**, **rank**, **identity**, **positive**,
  **Target** and **ID**, and set **Name** to `TMUE_3000011388-like`.
- Right-click the gene, select **CDS → Open feature details** and delete
  **score**, **rank**, **identity**, **Target** and **Name**.
- Right-click the gene, select **gene → Open feature details** and set **name**
  and **gene_name** to `TMUE_3000011388-like`.

### Check and export

- Open the **⋮** menu beside **Annotations (Trichuris trichiura)** and select
  **View Check Results**. The table should be empty. Click **Close**.
- In the same **⋮** menu, select **Export annotations** and click **Download**.

![The finished gene model above the evidence](peptide_missing_gene_final.png)

## Why this model is right

These analyses were run outside Apollo.

**TTRE1953: RNA-seq supports every intron**, and the added exons are conserved.

[![The rebuilt TTRE1953 with the T. muris peptides, phyloP conservation and RNA-seq](peptide_evidence_followup_ttre1953.png)](https://jbrowse.org/demos/trich/live/ttre1953.html)

**The new gene has a transthyretin-like protein domain.**

[![The new transthyretin-like gene with its peptides, conservation and RNA-seq](peptide_evidence_followup_ttr_like.png)](https://jbrowse.org/demos/trich/live/ttr_like.html)

<details>
<summary>Data sources</summary>

- Spectra from two public _T. muris_ datasets (PRIDE PXD006344 and PXD008387)
  were searched with Comet.
- miniprot aligned the _T. muris_ proteins to the _T. trichiura_ genome, which
  placed each peptide.
- The track keeps exact matches only. It shows that _T. trichiura_ encodes a
  peptide, not that it makes the protein.

</details>

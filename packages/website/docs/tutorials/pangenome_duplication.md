---
sidebar_label: Annotate a duplicated gene
sidebar_position: 7
---

import { paperDemoUrls } from '@site/src/demoUrls'

# Annotate a partly duplicated RAD52 gene on a human haplotype

One person's copy of the DNA repair gene _RAD52_ has exons 2 to 7 twice. Gene
annotations copied over from the reference genome miss this. Annotate it using
long reads.

![The finished transcript in the Annotations track of the haplotype row, below the GRCh38 row and its RefSeq transcript. Red bands join the one GRCh38 copy of exons 2 to 7 to both copies on the haplotype.](pangenome_duplication_final.png)

<a href={paperDemoUrls.pangenomeDuplication}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

Edits stay in your browser. **Apollo → Undo** reverts the last one.

## 1. Spot the duplication

The top row is the reference genome and the bottom row is this person's. Where
two red bands leave the same stretch of the reference, this person has it twice.
The boxed transcript runs through both copies.

![The starting view. The top row is GRCh38 with the RefSeq RAD52 transcript, the bottom row is HG02965 haplotype 2 with the three gene sets and the long reads, and red bands join them. A red box marks STRG.1.1, the StringTie transcript that runs through both copies.](pangenome_duplication_start.png)

## 2. Turn STRG.1.1 into an annotation

- Right-click the boxed transcript, **STRG.1.1**, and select **Create Apollo
  annotation**.
- Untick **STRG.1.2** to **STRG.1.7**, then click **Create**.

![The Create Apollo Annotation dialog with the gene STRG.1 and the transcript STRG.1.1 selected](pangenome_duplication_dialog.png)

## 3. Verify the introns against the reads

- Right-click your new transcript and select **mRNA → Open transcript editor**.
- In the **Exons** table, check that every exon has **AG** before it and **GT**
  after it, except at the two ends of the transcript.
- Check that each intron matches an arc in the reads track.

## 4. Translate the transcript

- Right-click your transcript and select **mRNA → Add coding sequence**.
- Keep **Calculate longest open reading frame** and click **Submit**.
- In the transcript editor, open **Translation**.

The protein's DNA-binding domain now appears twice:

![The transcript editor beside the view, with the Exons table and the Translation section open. The translation begins with MSGTEEA, and the same stretch appears again further down.](pangenome_duplication_translation.png)

## 5. Name your gene and export it

- In the transcript editor, expand **Attributes**, then use the **⋯** menus to
  delete the copied StringTie IDs (**ID** and **\_id**), and set **Name** to
  `RAD52-dup`.
- Right-click the transcript and select **gene → Open feature details**.
- Delete **ID** and set **Name** to `RAD52`.
- Close the right panel.
- Open the **⋮** menu beside **Annotations (HG02965 haplotype 2)** and select
  **View Check Results**. The table should be empty. Click **Close**.
- In the same **⋮** menu, select **Export annotations** and click **Download**.

<details>
<summary>Data sources</summary>

- **Genome:** HG02965 haplotype 2, Human Pangenome Reference Consortium release
  2 (GCA_042031845.1), CM087394.1:913,901-1,019,000.
- **Reference:** GRCh38 chr12:910,000-995,000, aligned with minimap2.
- **Gene sets:** HPRC Liftoff, HPRC CAT v1.3 and Ensembl 2024_10.
- **Reads:** PacBio Kinnex cDNA from the same cell line, assembled with
  StringTie 3.0.3 ([preprint](https://doi.org/10.64898/2026.07.21.739710), Fig.
  5g).
- **Limit:** the reads show that the transcript exists, not that the protein is
  made.

</details>

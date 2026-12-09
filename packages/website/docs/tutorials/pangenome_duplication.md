---
sidebar_position: 7
---

import { paperDemoUrls } from '@site/src/demoUrls'

# Annotate a partly duplicated RAD52 gene on a human haplotype

This tutorial annotates a gene on one haplotype from the human pangenome, at a
place where that haplotype differs from the reference genome.

- **The difference:** on this haplotype (Human Pangenome Reference Consortium
  sample HG02965, haplotype 2), exons 2 to 7 of the DNA repair gene _RAD52_ are
  there twice, one copy after the other. The reference genome, GRCh38, has them
  once.
- **The problem:** the three gene annotations released for this haplotype were
  carried over from the reference, and none of them includes both copies.
- **The evidence:** PacBio Kinnex long reads from the HG02965 cell line, which
  the HPRC released with the assembly, run through both copies. The
  [HPRC release 2 preprint](https://doi.org/10.64898/2026.07.21.739710) reports
  the same transcript (its Fig. 5g).

You start from a transcript that StringTie assembled from those reads, check its
introns against the reads, add its coding sequence and export it as GFF3.

![The finished transcript in the Annotations track of the haplotype row, below the GRCh38 row and its RefSeq transcript. Red bands join the one GRCh38 copy of exons 2 to 7 to both copies on the haplotype.](pangenome_duplication_final.png)

In this tutorial you will learn to:

- compare a haplotype with the reference genome in a synteny view
- check introns against long reads
- build a gene that annotations lifted from the reference miss

<a href={paperDemoUrls.pangenomeDuplication}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

Edits stay in your browser. **Apollo → Undo** reverts the last one.

## 1. Spot the duplication

Compare this haplotype with the reference genome to see which exons it has
twice.

![The starting view. The top row is GRCh38 with the RefSeq RAD52 transcript, the bottom row is HG02965 haplotype 2 with the three gene sets and the long reads, and red bands join them. A red box marks STRG.1.1, the StringTie transcript that runs through both copies.](pangenome_duplication_start.png)

- **Two genomes:** the top row is the reference genome, GRCh38, with the RefSeq
  _RAD52_ transcript. The bottom row is HG02965 haplotype 2. _RAD52_ is on the
  reverse strand, so both rows are flipped and the gene reads from exon 1 on the
  left to exon 12 on the right.
- **The duplication:** the red bands join matching sequence. Each side of the
  gene lines up one to one, and the one GRCh38 copy of exons 2 to 7 splits into
  two bands, one to each copy on the haplotype.
- **RefSeq lifted (HPRC Liftoff):** the MANE transcript is placed on exon 1 and
  the first copy, and stops there, with no stop codon and none of exons 8 to 12.
- **GENCODE projected (HPRC CAT):** the top row runs from exon 1 to the second
  copy and skips the first. The row below it, built from reads, enters the first
  copy but has no coding sequence and ends before exon 8.
- **Ensembl (HPRC gene set):** the transcript skips the first copy, as the top
  CAT row does.
- **StringTie transcripts (HG02965 Kinnex reads):** StringTie assembled these
  transcripts from the long reads below. The top one, STRG.1.1, has the most
  reads and runs from exon 1 through both copies to exon 12. Fewer reads support
  each of the others, and some of them have one copy.
- **Kinnex long reads (HG02965, HPRC release 2):** full-length cDNA reads from
  the HG02965 cell line, one per line below the arcs. The junction arcs join
  exon 1 to the first copy, the end of the first copy to the start of the
  second, and the second copy to exon 8.
- **The telling junction:** the arc between the two copies can only come from
  this haplotype.

## 2. Turn STRG.1.1 into an annotation

STRG.1.1 is a transcript assembled from long reads that includes both copies of
the duplicated exons.

- Right-click the top transcript (STRG.1.1) in **StringTie transcripts (HG02965
  Kinnex reads)** and select **Create Apollo annotation**.
- In the dialog, clear the boxes for **STRG.1.2** to **STRG.1.7**, keep
  **STRG.1** and **STRG.1.1**, and click **Create**.

![The Create Apollo Annotation dialog with the gene STRG.1 and the transcript STRG.1.1 selected](pangenome_duplication_dialog.png)

A gene with one transcript appears in **Annotations (HG02965 haplotype 2)**,
with the 18 exons of STRG.1.1. It is gray because it has no coding sequence yet.

## 3. Verify the introns against the reads

Check that each intron of your transcript has normal splice sites and is
supported by reads.

- Right-click your transcript in **Annotations (HG02965 haplotype 2)** and
  select **mRNA → Open transcript editor**.
- In the **Exons** table, check that each exon has **AG** before it and **GT**
  after it, except the two ends of the transcript.
- Compare each intron with the junction arcs in the reads track. Each one should
  match an arc that many reads share.

## 4. Translate the transcript

Add a coding sequence to see what protein the duplicated gene would make.

- Right-click your transcript in **Annotations (HG02965 haplotype 2)** and
  select **mRNA → Add coding sequence**.
- Keep **Calculate longest open reading frame** and click **Submit**.
- In the transcript editor, open the **Translation** section.

![The transcript editor beside the view, with the Exons table and the Translation section open. The translation begins with MSGTEEA, and the same stretch appears again further down.](pangenome_duplication_translation.png)

- **The protein:** the translation starts with the first part of RAD52, which
  holds its DNA-binding domain. After a short stretch read from the second
  copy's exon 2, the full RAD52 protein follows, so the DNA-binding domain is
  there twice.

## 5. Name your gene and export it

Your annotation still has the names and IDs that StringTie gave it. Rename it
before you export.

- Right-click your transcript, select **mRNA → Open transcript editor** and open
  **Attributes**.
- Use the **⋯** menus to delete **ID** and **\_id**, and to edit **Name** to
  `RAD52-dup`.
- Right-click the transcript and select **gene → Open feature details**.
- Delete **ID** and edit **Name** to `RAD52`.
- Close the panel on the right.
- Open the **⋮** menu beside **Annotations (HG02965 haplotype 2)** and select
  **View Check Results**. Check that the table is empty, and click **Close**.
- Open the **⋮** menu beside **Annotations (HG02965 haplotype 2)** again, select
  **Export annotations** and click **Download**.

## Trace the data and its limits

- **Assembly:** HG02965 haplotype 2, HPRC release 2 (GCA_042031845.1), the
  region CM087394.1:913,901-1,019,000.
- **Reference:** GRCh38 chr12:910,000-995,000, with the RefSeq MANE Select
  transcript NM_134424.4. The red bands are a minimap2 alignment of the
  haplotype region to this region.
- **Gene sets:** HPRC Liftoff, HPRC CAT v1.3 and the Ensembl 2024*10 gene set
  for this assembly, each cut to \_RAD52*.
- **Reads:** PacBio Kinnex full-length cDNA reads from the HG02965
  lymphoblastoid line ([preprint](https://doi.org/10.64898/2026.07.21.739710)),
  aligned with minimap2. Some come from haplotype 1, which has one copy. The
  transcripts are StringTie 3.0.3 in long-read mode.
- **Protein not tested:** the reads show that the transcript exists. Whether the
  cell makes the protein with the doubled domain is not tested here.

---
sidebar_position: 3
---

import { paperDemoUrls } from '@site/src/demoUrls'

# Add an alternative first exon to human IFT25

In this tutorial you build a transcript of the human gene _IFT25_ with a new
first exon from brain long reads and CAGE, and export it as GFF3.

- **The annotation in this demo:** GENCODE added this transcript, IFT25-209,
  through TAGENE, its curation of long-read data. The **Ensembl genes** track is
  release 115 without the TAGENE transcripts, so it stands in for the annotation
  before that curation.
- **The approach:** copy the MANE Select transcript, IFT25-201, and move the
  first exon of the copy to the one the reads show.

![The whole window with the new transcript highlighted in the Annotations track. Its first exon, in a red box, lies to the left of the first exons of the other transcripts, above the long reads and CAGE tags that support it. The bottom track is labelled Ensembl genes, release 115 (before TAGENE).](alternative_first_exon_final.png)

In this tutorial you will learn to:

- read long-read and CAGE evidence for a second transcription start
- copy a transcript and drag its first exon into place
- edit transcript attributes and export the result as GFF3

<a href={paperDemoUrls.alternativeFirstExon}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

Edits stay in your browser. **Apollo → Undo** reverts the last one.

## 1. Spot the second start site

Look for reads that start somewhere other than the annotated first exon.

![The starting view at the 5′ end of IFT25. A red box runs down the PacBio, ONT, StringTie and CAGE reverse tracks, around a group of reads, an assembled first exon and a CAGE cluster to the left of the annotated first exons.](alternative_first_exon_evidence.png)

- **Flipped view:** _IFT25_ is on the reverse strand, so the view is flipped and
  the gene reads from left to right.
- **Annotated first exon:** the transcripts in the **Annotations (Homo
  sapiens)** track start in one first exon, where most of the long reads start.
- **Upstream reads:** in both RNA-seq tracks a smaller group of reads starts
  further left, in the red box, and is spliced to the rest of the gene.
- **CAGE reverse:** a cluster of transcription start sites lies under the start
  of the upstream reads.
- **StringTie:** the transcripts assembled from both sets of reads include one
  that starts in the same upstream exon. It ends at the same splice site as the
  exon you will annotate, and starts 2 bases from where yours will.
- **Ensembl genes:** the transcripts drawn under the red box, like the reads at
  the far left, belong to the neighbouring gene _LRRC42_.

## 2. Duplicate IFT25-201

Your new transcript differs from IFT25-201 only in its first exon, so start from
a copy of it.

- Right-click the longest first exon in the **Annotations (Homo sapiens)** track
  and point to **mRNA**, whose submenu header reads IFT25-201.
- Select **Duplicate feature**.
- Click **Yes**.

![The whole window with the right-click menu open on the first exon of IFT25-201. The mRNA submenu is open and Duplicate feature, its last item, is highlighted.](alternative_first_exon_menu.png)

- **Where the copy is:** your copy of IFT25-201 is highlighted, in the row below
  the original.

## 3. Drag the first exon into place

Move the first exon of your copy to where the upstream reads are.

- Drag the left end of the first exon of your copy (the highlighted transcript)
  to the left until the readout by the pointer shows `53946319`.
- Drag the right end of the same exon to the left until the readout shows
  `53946237`.

![The whole window after the two drags. A red box marks the moved first exon of the copy, above the upstream reads and CAGE cluster.](alternative_first_exon_moved.png)

- **Where to grab:** press just inside the end of the exon, where the pointer
  becomes a resize arrow.

## 4. Name your new transcript

- Right-click your copied transcript and select **mRNA → Open transcript
  editor**.
- Check that the first row of the **Exons** table reads `53946319` and
  `53946237`. The green **GT** beside it means the intron after your new exon
  starts with a valid splice site.
- Open **Attributes**.
- Open the **⋯** menu beside **Name** and select **Edit**.
- Enter a name such as `IFT25-new` and click **Update**.
- Open the **⋯** menu beside **transcript_id** and select **Delete**.
- Close the transcript editor.

You delete `transcript_id` because it holds the Ensembl ID of IFT25-201, the
transcript you copied.

## 5. Check your transcript and export it

- Enter `1:53921300..53946700[rev]` in the location box.
- Open the **⋮** menu beside **Annotations (Homo sapiens)** and select **View
  Check Results**.
- Click **Close**.
- Open the **⋮** menu beside **Annotations (Homo sapiens)** again, select
  **Export annotations** and click **Download**.

![The whole IFT25 gene, with the new transcript highlighted in the Annotations track and its first exon in a red box at the left end. Junction arcs in the PacBio and ONT tracks join the exons.](alternative_first_exon_overview.png)

- **Downstream exons:** junction arcs from the long reads join your new first
  exon to the rest of the transcript.
- **Check results:** the table is empty when every transcript passes Apollo's
  checks, as here.

## See where the new exon is used

The analyses in this section were run on the exported model outside Apollo, and
each screenshot opens its result in JBrowse.

| Tissues                                                                                                                                   | Coding potential                                                                                                                                                                                                    |
| ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![The share of IFT25 transcripts that start at the new first exon, by tissue](alternative_first_exon_followup_tissues.png)                | [![IFT25 with long reads, CAGE, ribosome footprints and PhyloCSF tracks](alternative_first_exon_followup_coding.png)](https://jbrowse.org/demos/trich/live/ift25.html)                                              |
| Short reads from every tissue in GTEx use the new first exon, so the annotation before TAGENE was missing a common transcript of _IFT25_. | Ribosome footprints and PhyloCSF scores stay low over both first exons, so the new exon is 5′ UTR and the protein is unchanged. [Open the gene with those tracks.](https://jbrowse.org/demos/trich/live/ift25.html) |

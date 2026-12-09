---
sidebar_label: Alternative first exon (IFT25)
sidebar_position: 3
---

import { paperDemoUrls } from '@site/src/demoUrls'

# Add an alternative first exon to human IFT25

Long reads show that the human gene _IFT25_ has a second place where
transcription starts. Add a transcript that uses it.

![The whole window with the new transcript highlighted in the Annotations track. Its first exon, in a red box, lies to the left of the first exons of the other transcripts, above the long reads and CAGE tags that support it. The bottom track is labelled Ensembl genes, release 115 (before TAGENE).](alternative_first_exon_final.png)

<a href={paperDemoUrls.alternativeFirstExon}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

Edits stay in your browser. **Apollo → Undo** reverts the last one.

## 1. Spot the second start site

The red box marks reads and CAGE tags (transcription start sites) that begin
upstream of the annotated first exon.

The pictures label the Ensembl track **release 115 (before TAGENE)**. In the
demo it is called **Ensembl genes**.

![The starting view at the 5′ end of IFT25. A red box runs down the PacBio, ONT, StringTie and CAGE reverse tracks, around a group of reads, an assembled first exon and a CAGE cluster to the left of the annotated first exons.](alternative_first_exon_evidence.png)

## 2. Duplicate IFT25-201

- Right-click the longest first exon in the **Annotations (Homo sapiens)** track
  and point to **mRNA** (IFT25-201).
- Select **Duplicate feature** and click **Yes**.

![The whole window with the right-click menu open on the first exon of IFT25-201. The mRNA submenu is open and Duplicate feature, its last item, is highlighted.](alternative_first_exon_menu.png)

## 3. Drag the first exon into place

On your copy, the highlighted transcript:

- Point at the left end of the first exon until you see a resize arrow, then
  drag left until the readout shows `53946319`.
- Drag its right end left until the readout shows `53946237`.

![The whole window after the two drags. A red box marks the moved first exon of the copy, above the upstream reads and CAGE cluster.](alternative_first_exon_moved.png)

## 4. Name your new transcript

- Right-click your copy and select **mRNA → Open transcript editor**.
- Expand **Attributes**, open **⋯** beside **Name**, select **Edit**, enter
  `IFT25-new` and click **Update**.
- Delete **transcript_id**, which still holds the ID of IFT25-201.
- Close the editor.

## 5. Check your transcript and export it

- Enter `1:53921300..53946700[rev]` in the location box.
- Open the **⋮** menu beside **Annotations (Homo sapiens)** and select **View
  Check Results**. The table should be empty. Click **Close**.
- In the same **⋮** menu, select **Export annotations** and click **Download**.

![The whole IFT25 gene, with the new transcript highlighted in the Annotations track and its first exon in a red box at the left end. Junction arcs in the PacBio and ONT tracks join the exons.](alternative_first_exon_overview.png)

GENCODE lists this transcript as IFT25-209. The demo's Ensembl track leaves it
out so that you can build it.

## See where the new exon is used

These analyses were run outside Apollo.

**Every tissue in GTEx uses the new exon.**

![The share of IFT25 transcripts that start at the new first exon, by tissue](alternative_first_exon_followup_tissues.png)

**It does not look coding**, so the protein is unchanged. Click to open.

[![IFT25 with long reads, CAGE, ribosome footprints and PhyloCSF tracks](alternative_first_exon_followup_coding.png)](https://jbrowse.org/demos/trich/live/ift25.html)

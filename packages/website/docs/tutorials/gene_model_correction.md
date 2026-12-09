---
sidebar_position: 2
---

import { paperDemoUrls } from '@site/src/demoUrls'

# Worked example: correcting a gene model in Trichuris trichiura

The WormBase model of the _Trichuris trichiura_ gene TTRE4102 has one misplaced
intron and lacks the exons at its 5′ end. In this example you build a
replacement from a transcript that StringTie assembled from full-length Iso-Seq
reads and export the result as GFF3.

![The finished TTRE4102 model in the Annotations track, above the WormBase model, the StringTie transcript and the Iso-Seq reads. One orange mark remains, on the GC intron.](ttre4102_final.png)

<a href={paperDemoUrls.geneModelCorrection}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

Edits stay in your browser. **Apollo → Undo** reverts the last one.

## 1. Create a transcript from the StringTie assembly

- Right-click STRG.2.1 in the **StringTie (Iso-Seq reads)** track and select
  **Create Apollo annotation**.
- Keep **STRG.2** and **STRG.2.1** selected and click **Create**.

![The whole window with the StringTie transcript boxed and its menu open on Create Apollo annotation](ttre4102_stringtie.png)

- **Flipped view:** the gene is on the reverse strand, so the view is flipped
  and the gene reads from left to right.

## 2. Compare the introns

- Enter `TTRE_chr2:9265031..9265130[rev]` in the location box and press
  <kbd>Enter</kbd>.
- Click the **Open track selector** button at the left of the view header.
- Turn on **Reference sequence (Trichuris trichiura)** and close the track
  selector.

![The flagged intron at base level. Red boxes mark the offset between the new transcript (upper row) and the WormBase model (lower row) at both ends of the intron.](ttre4102_junction.png)

- **Intron position:** the intron in the new transcript lies a few bases to the
  right of the WormBase intron. The WormBase intron leaves a stop codon in
  frame, so its coding sequence starts at a later ATG.
- **Orange mark:** the new intron starts with GC, and Apollo's check accepts
  only GT. The mark stays on the finished model.

## 3. Add the coding sequence

- Enter `TTRE_chr2:9256501..9269000[rev]` in the location box and press
  <kbd>Enter</kbd>.
- Right-click the new transcript and select **mRNA → Add coding sequence**.
- Keep **Calculate longest open reading frame** and click **Submit**.

![The new transcript above the WormBase model, with its additional 5′ exons boxed](ttre4102_both.png)

- **Result:** the new transcript has the exons at the 5′ end (boxed), and its
  coding sequence starts in them. The **Translation** section of the transcript
  editor shows a protein of 1,049 residues, about half as long again as the
  WormBase one.

## 4. Name the transcript and the gene

- Right-click the transcript and select **mRNA → Open transcript editor**.
- Open the **Attributes** section.
- Use the **⋯** menus to delete **ID** and **\_id**, and to edit **Name** to
  `TTRE4102_t1`, the name of the transcript it replaces.
- Right-click the transcript and select **gene → Open feature details**.
- Delete **ID** and edit **Name** to `TTRE4102`.

Leave **source**, which becomes the source column of the GFF3.

## 5. Check and export

- Open the **⋮** menu beside **Annotations (Trichuris trichiura)** and select
  **View Check Results**.
- Confirm that the one message is the GC splice site from step 2, and click
  **Close**.
- Open the same menu, select **Export annotations** and click **Download**.

## 6. Open your model as a track

The 3D and alignment viewers are JBrowse plugins that open from an ordinary gene
track, so load the GFF3 you just downloaded.

- Select **Tools → Plugin store** and click **Install** for **Protein3d** and
  **MsaView**.
- Select **File → Open track**, click **File** under **Main file**, choose your
  GFF3 and click **Add**.
- Right-click the gene in the new track and point to **Launch**.

![The exported GFF3 open as a new track, with the gene's right-click menu open on Launch, showing Protein view and MSA view](ttre4102_view_launch.png)

## 7. View the protein in 3D

You need a structure file for the protein. Download
<a href="/tutorials/ttre4102/ttre4102_predicted_structure.pdb" download>our
Boltz prediction</a> (residues 24–584), or predict your own: copy the protein
from the **Translation** section of the transcript editor into
[AlphaFold Server](https://alphafoldserver.com) or
[ColabFold](https://github.com/sokrypton/ColabFold).

- Right-click the gene in the new track and select **Launch → Protein view...**.
- Open the **Your file or URL** tab and choose the structure file.
- Click **Launch 3D protein structure view**.

![The gene beside the predicted structure of its protein in the protein view](ttre4102_view_structure.png)

- **Check the match:** the line above the sequence reads **100% identity**, so
  the structure was predicted from the protein your model encodes.
- **pLDDT:** the colored bar under the sequence is the predictor's confidence,
  with blue high and orange low.

## 8. Compare the protein with its orthologs

Download <a href="/tutorials/ttre4102/ttre4102_orthologs.aln.fa" download>the
alignment</a> of the corrected protein with five related proteins, made with
FAMSA.

- Right-click the gene in the new track and select **Launch → MSA view...**.
- Open the **Manual upload** tab, choose the alignment file and click
  **Submit**.
- Drag the alignment to residue 166.

![The gene beside the alignment around residue 166, where all six proteins are nearly identical](ttre4102_view_alignment.png)

- **What to look for:** `DDG` at residues 165–167 includes an aspartate of the
  active site. It is conserved from whipworms to human, and the WormBase protein
  starts too late to have it.

## Follow-up analysis

The analyses in this section were run on the exported model outside Apollo, and
each screenshot opens its result in JBrowse.

| Predicted structure                                                                                                                                                                                                                                                                              | Related structures                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [![The predicted structure of the corrected protein, with the part the WormBase model lacks in orange and the active-site residues in red](ttre4102_followup_core.png)](https://jbrowse.org/demos/trich/live/ttre4102_structure.html)                                                            | [![The predicted TTRE4102 structure (green) superposed on the T. muris AlphaFold model (blue) and the crystal structure of human furin (purple), with the active-site residues in red](ttre4102_followup_superposed.png)](https://jbrowse.org/demos/trich/live/ttre4102_superposed.html) |
| A Boltz prediction of the corrected protein folds like related proteases. The part the WormBase model lacks is orange, and the active-site residues, red, sit together, mostly in that part. [Open the structure beside the gene.](https://jbrowse.org/demos/trich/live/ttre4102_structure.html) | The prediction superposes on the _T. muris_ model and on the crystal structure of human furin. [Open the superposition.](https://jbrowse.org/demos/trich/live/ttre4102_superposed.html)                                                                                                  |

| Protein alignment                                                                                                                                                                                          | Short reads                                                                                                                                                                                                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [![The corrected protein aligned with its orthologs, with the WormBase row empty over the part it lacks](ttre4102_followup_alignment.png)](https://jbrowse.org/demos/trich/live/ttre4102_msa_missing.html) | [![RNA-seq reads grouped into spliced and unspliced. The spliced reads use the corrected intron, and the unspliced reads stop 1 or 2 bases into it](ttre4102_followup_reads.png)](https://jbrowse.org/demos/trich/live/ttre4102_intron.html)                                                                                                 |
| In a FAMSA alignment, the part the WormBase model lacks is conserved from whipworms to human. [Open the alignment.](https://jbrowse.org/demos/trich/live/ttre4102_msa_missing.html)                        | RNA-seq reads from another library splice the intron of step 2 and not the WormBase one. In the unspliced group, most reads stop 1 or 2 bases into the intron, where the sequence still matches the next exon, and the aligner soft-clips the rest of the read. [Open the reads.](https://jbrowse.org/demos/trich/live/ttre4102_intron.html) |

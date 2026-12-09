---
sidebar_position: 2
---

import { paperDemoUrls } from '@site/src/demoUrls'

# Fix a misplaced intron that truncates a whipworm protease

The WormBase model of the _Trichuris trichiura_ gene TTRE4102 has one misplaced
intron and lacks the exons at its 5′ end. In this tutorial you build a
replacement from a transcript that StringTie assembled from full-length Iso-Seq
reads and export the result as GFF3.

![The finished TTRE4102 model in the Annotations track, above the WormBase model, the StringTie transcript and the Iso-Seq reads. One orange mark remains, on the GC intron.](ttre4102_final.png)

In this tutorial you will learn to:

- compare a published model with a transcript assembled from long reads
- add a coding sequence, name the gene and export it as GFF3
- check your protein against a 3D structure and an alignment of its orthologs

<a href={paperDemoUrls.geneModelCorrection}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

Edits stay in your browser. **Apollo → Undo** reverts the last one.

## 1. Turn the StringTie transcript into an annotation

Build the replacement model from a transcript assembled from long reads.

- Right-click the transcript STRG.2.1 in the **StringTie (Iso-Seq reads)** track
  and select **Create Apollo annotation**.
- Keep **STRG.2** and **STRG.2.1** selected and click **Create**.

![The whole window with the StringTie transcript boxed and its menu open on Create Apollo annotation](ttre4102_stringtie.png)

- **Flipped view:** the gene is on the reverse strand, so the view is flipped
  and the gene reads from left to right.

## 2. Find the misplaced intron

Zoom in to see where your annotation and the WormBase model disagree.

- Enter `TTRE_chr2:9265031..9265130[rev]` in the location box and press
  <kbd>Enter</kbd>.
- Click the **Open track selector** button at the left of the view header.
- Turn on **Reference sequence (Trichuris trichiura)** and close the track
  selector.

![The flagged intron at base level. Red boxes mark the offset between the new transcript (upper row) and the WormBase model (lower row) at both ends of the intron.](ttre4102_junction.png)

- **Intron position:** the intron in your annotation (upper row) lies a few
  bases to the right of the intron in the **WormBase genes** model. The WormBase
  intron leaves a stop codon in frame, so its coding sequence starts at a later
  ATG.
- **Orange mark:** your intron starts with the bases GC, and Apollo's check
  accepts only GT. The reads support GC, so leave the mark on your model.

## 3. Translate the transcript

Add a coding sequence to see how much longer the corrected protein is.

- Enter `TTRE_chr2:9256501..9269000[rev]` in the location box and press
  <kbd>Enter</kbd>.
- Right-click your transcript in the **Annotations** track and select **mRNA →
  Add coding sequence**.
- Keep **Calculate longest open reading frame** and click **Submit**.

![The new transcript above the WormBase model, with its additional 5′ exons boxed](ttre4102_both.png)

- **Result:** your transcript has extra exons at its 5′ end (boxed) that the
  WormBase model lacks, and its coding sequence starts in them. The
  **Translation** section of the transcript editor shows a protein of 1,049
  residues, about half as long again as the WormBase one.

## 4. Name your corrected gene

Give your annotation the WormBase names in place of the StringTie ones.

- Right-click your transcript and select **mRNA → Open transcript editor**.
- Open the **Attributes** section.
- Use the **⋯** menus to delete **ID** and **\_id**, and to edit **Name** to
  `TTRE4102_t1`, the name of the WormBase transcript yours replaces.
- Right-click your transcript and select **gene → Open feature details**.
- Delete **ID** and edit **Name** to `TTRE4102`.

Leave **source**, which becomes the source column of the GFF3.

## 5. Check your model and export it

- Open the **⋮** menu beside **Annotations (Trichuris trichiura)** and select
  **View Check Results**.
- Confirm that the only message is about a splice site that reads GC where
  Apollo expects GT, which the reads support. Click **Close**.
- Open the **⋮** menu beside **Annotations (Trichuris trichiura)** again, select
  **Export annotations** and click **Download**.

## 6. Load your exported model as a track

The 3D and alignment viewers are JBrowse plugins that open from an ordinary gene
track, not from the **Annotations** track. Load the GFF3 file you exported from
Apollo as its own track.

- Select **Tools → Plugin store** and click **Install** for **Protein3d** and
  **MsaView**.
- Select **File → Open track**, click **File** under **Main file**, choose your
  GFF3 and click **Add**.
- Right-click the gene in the track made from your GFF3 file and point to
  **Launch**.

![The exported GFF3 open as a new track, with the gene's right-click menu open on Launch, showing Protein view and MSA view](ttre4102_view_launch.png)

## 7. Explore your protein in 3D

See the shape of the protein your corrected model encodes. You need a structure
file for it. Download
<a href="/tutorials/ttre4102/ttre4102_predicted_structure.pdb" download>our
Boltz prediction</a> (residues 24–584), or predict your own: copy the protein
from the **Translation** section of the transcript editor into
[AlphaFold Server](https://alphafoldserver.com) or
[ColabFold](https://github.com/sokrypton/ColabFold).

- Right-click the gene in the track made from your exported GFF3 file and select
  **Launch → Protein view...**. If **Launch** is missing, install the
  **Protein3d** plugin from **Tools → Plugin store**.
- Open the **Your file or URL** tab and choose the structure file.
- Click **Launch 3D protein structure view**.

![The gene beside the predicted structure of its protein in the protein view](ttre4102_view_structure.png)

- **Check the match:** the line above the sequence reads **100% identity**, so
  the structure was predicted from the protein your model encodes.
- **pLDDT:** the colored bar under the sequence is the predictor's confidence,
  with blue high and orange low.

## 8. Align your protein with its orthologs

Check that the part of the protein your correction restored is conserved in
other species. Download
<a href="/tutorials/ttre4102/ttre4102_orthologs.aln.fa" download>an
alignment</a> of the corrected protein with five related proteins.

- Right-click the gene in the track made from your exported GFF3 file and select
  **Launch → MSA view...**. If that entry is missing, install the **MsaView**
  plugin from **Tools → Plugin store**.
- Open the **Manual upload** tab, choose the alignment file and click
  **Submit**.
- Drag the alignment to residue 166.

![The gene beside the alignment around residue 166, where all six proteins are nearly identical](ttre4102_view_alignment.png)

- **What to look for:** `DDG` at residues 165–167 includes an aspartate of the
  active site. It is conserved from whipworms to human, and the WormBase protein
  starts too late to have it.

## Test your correction further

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

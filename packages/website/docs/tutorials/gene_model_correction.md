---
sidebar_label: Fix a misplaced intron
sidebar_position: 2
---

import { paperDemoUrls } from '@site/src/demoUrls'

# Fix a misplaced intron that truncates a whipworm protease

The WormBase model of the whipworm gene TTRE4102 has an intron in the wrong
place, so its protein is missing the first third. Rebuild it from long reads.

![The finished TTRE4102 model in the Annotations track, above the WormBase model, the StringTie transcript and the Iso-Seq reads. One orange mark remains, on the GC intron.](ttre4102_final.png)

<a href={paperDemoUrls.geneModelCorrection}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

Edits stay in your browser. **Apollo → Undo** reverts the last one.

## 1. Turn the StringTie transcript into an annotation

- Right-click the **STRG.2** transcript in the **StringTie (Iso-Seq reads)**
  track and select **Create Apollo annotation**.
- Keep **STRG.2** and **STRG.2.1** selected and click **Create**.

![The whole window with the StringTie transcript boxed and its menu open on Create Apollo annotation](ttre4102_stringtie.png)

## 2. Find the misplaced intron

- Enter `TTRE_chr2:9265031..9265130[rev]` in the location box and press
  <kbd>Enter</kbd>.
- Click **Open track selector**, turn on **Reference sequence (Trichuris
  trichiura)** and close the selector.

Your intron (top) is a few bases off from the WormBase one (bottom):

![The flagged intron at base level. Red boxes mark the offset between the new transcript (upper row) and the WormBase model (lower row) at both ends of the intron.](ttre4102_junction.png)

The orange **!** is expected. Your intron starts with GC, which the reads
support but Apollo's check does not accept.

## 3. Translate the transcript

- Enter `TTRE_chr2:9256501..9269000[rev]` in the location box and press
  <kbd>Enter</kbd>.
- Right-click your transcript and select **mRNA → Add coding sequence**.
- Keep **Calculate longest open reading frame** and click **Submit**.

Your protein starts in exons that WormBase lacks. The **Translation** section of
the transcript editor shows 1,049 residues.

![The new transcript above the WormBase model, with its additional 5′ exons boxed](ttre4102_both.png)

## 4. Name your corrected gene

- Right-click your transcript and select **mRNA → Open transcript editor**.
- Expand **Attributes**, then use the **⋯** menus to delete the copied StringTie
  IDs (**ID** and **\_id**), and set **Name** to `TTRE4102_t1`.
- Right-click the transcript and select **gene → Open feature details**.
- Delete **ID** and set **Name** to `TTRE4102`.

## 5. Check your model and export it

- Open the **⋮** menu beside **Annotations (Trichuris trichiura)** and select
  **View Check Results**. The only message should be the GC splice site. Click
  **Close**.
- In the same **⋮** menu, select **Export annotations** and click **Download**.

## 6. Load your exported model as a track

The protein viewers work on ordinary gene tracks, so reopen your export as one.

- Select **Tools → Plugin store** and install **Protein3d** and **MsaView**.
- Select **File → Open track**, click **File** under **Main file**, choose your
  GFF3 and click **Add**.
- Right-click the gene in this new track and point to **Launch**.

![The exported GFF3 open as a new track, with the gene's right-click menu open on Launch, showing Protein view and MSA view](ttre4102_view_launch.png)

## 7. Explore your protein in 3D

- Download
  <a href="/tutorials/ttre4102/ttre4102_predicted_structure.pdb" download>the
  predicted structure</a> of residues 24–584. Or make your own: paste the
  protein from the transcript editor's **Translation** section into
  [AlphaFold Server](https://alphafoldserver.com).
- Right-click the gene in your exported track and select **Launch → Protein
  view...**.
- On the **Your file or URL** tab, choose the structure file and click **Launch
  3D protein structure view**.

**100% identity** means the structure matches that part of your protein:

![The gene beside the predicted structure of its protein in the protein view](ttre4102_view_structure.png)

## 8. Align your protein with its orthologs

- Download <a href="/tutorials/ttre4102/ttre4102_orthologs.aln.fa" download>the
  ortholog alignment</a>.
- Right-click the gene in your exported track and select **Launch → MSA
  view...**.
- On the **Manual upload** tab, choose the file and click **Submit**.
- Drag the alignment until the top row reads `LDDGIQRDHPD`.

The first `D` after the `L` is part of the active site. The WormBase protein
lacks this region, which is conserved from whipworm to human.

![The gene beside the alignment around residue 166, where all six proteins are nearly identical](ttre4102_view_alignment.png)

## Why this model is right

These analyses were run outside Apollo.

**Independent short reads splice your intron, not the WormBase one.**

[![RNA-seq reads grouped into spliced and unspliced. The spliced reads use the corrected intron, and the unspliced reads stop 1 or 2 bases into it](ttre4102_followup_reads.png)](https://jbrowse.org/demos/trich/live/ttre4102_intron.html)

**The restored part (orange) holds most of the active site (red).**

[![The predicted structure of the corrected protein, with the part the WormBase model lacks in orange and the active-site residues in red](ttre4102_followup_core.png)](https://jbrowse.org/demos/trich/live/ttre4102_structure.html)

<details>
<summary>More evidence</summary>

**It superposes on the _T. muris_ model and on human furin.**

[![The predicted TTRE4102 structure (green) superposed on the T. muris AlphaFold model (blue) and the crystal structure of human furin (purple), with the active-site residues in red](ttre4102_followup_superposed.png)](https://jbrowse.org/demos/trich/live/ttre4102_superposed.html)

**The WormBase protein (empty row) lacks a conserved region.**

[![The corrected protein aligned with its orthologs, with the WormBase row empty over the part it lacks](ttre4102_followup_alignment.png)](https://jbrowse.org/demos/trich/live/ttre4102_msa_missing.html)

</details>

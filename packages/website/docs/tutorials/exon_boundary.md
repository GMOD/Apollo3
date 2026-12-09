---
sidebar_label: Fix a frameshift
sidebar_position: 5
---

import { paperDemoUrls } from '@site/src/demoUrls'

# Fix a frameshifting splice site in a parasitic worm gene

The WormBase model of the _Onchocerca volvulus_ gene OVOC1304 starts its last
exon two bases off. The resulting frameshift cuts the protein short. Fix it in
the six-frame display.

In that display each row is one reading frame, and black marks are stop codons.
An exon sits in the row of its frame.

![The corrected OVOC1304 model in the six-frame display, above the reference sequence](exon_boundary_final.png)

<a href={paperDemoUrls.exonBoundary}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

Edits stay in your browser. **Apollo → Undo** reverts the last one.

## 1. Fix the splice site of exon 3

The orange **!** on exon 3 marks a bad splice site:

![The uncorrected gene, with exon 3 and its failed check marked](exon_boundary_before.png)

- Enter `OVOC_OM1b:8966056..8966136` in the location box.

An intron should end in AG. This one ends in AT, and the AG is two bases further
along. The gene reads right to left:

![Exon 3 before the edit, with the AT acceptor and the end to drag marked](exon_boundary_acceptor.png)

- Point at the right end of the green exon until you see a resize arrow, then
  drag left until the readout shows `8966121`.

The exon turns blue and moves into another reading frame. A new **!** means it
now needs a stop codon:

![Exon 3 after the edit, one row lower, with the next stop codon marked](exon_boundary_moved.png)

## 2. Drag the exon to the new stop codon

- Drag the left end of the blue exon to the stop codon (black mark), until the
  readout shows `8966066`.
- The coding sequence has not moved with it. Drag the left end of the blue
  coding part to `8966066` too. This time the readout says CDS.

![Exon 3 extended to the stop codon](exon_boundary_extended.png)

## 3. Check your protein in the transcript editor

- Click the blue exon to open the transcript editor.
- Check that every splice site label is green.
- Open **Translation**. The protein should run from M to a stop codon.

## 4. Remove the outdated protein ID

`wormpep=OVP12617` names the old, short protein.

- In the transcript editor, open **Attributes** and delete **wormpep**.
- Right-click the blue exon, select **CDS → Open feature details** and delete
  **wormpep** there too.
- Close the editor.

## 5. Check your model and export it

- Open the track's **⋮** menu and select **Display types →
  LinearApolloDisplay**.

![The track menu with Display types open](exon_boundary_display_menu.png)

- Open the **⋮** menu and select **View Check Results**. The table should be
  empty. Click **Close**.
- In the same **⋮** menu, select **Export annotations** and click **Download**.

## 6. Load your exported model as a track

The protein viewers work on ordinary gene tracks, so reopen your export as one.

- Select **Tools → Plugin store** and install **Protein3d** and **MsaView**.
- Select **File → Open track**, click **File** under **Main file**, choose your
  GFF3 and click **Add**.
- Right-click the gene in this new track and point to **Launch**.

![The exported gene open as a new track, with its right-click menu open on Launch](exon_boundary_view_launch.png)

## 7. Explore your protein in 3D

- Download
  <a href="/tutorials/ovoc1304/ovoc1304_predicted_structure.pdb" download>the
  predicted structure</a>.
- Right-click the gene in your exported track and select **Launch → Protein
  view...**.
- On the **Your file or URL** tab, choose the structure file and click **Launch
  3D protein structure view**.

![The corrected gene beside the predicted structure of its protein, a bundle of helices](exon_boundary_view_structure.png)

## 8. See what your fix restored

- Download <a href="/tutorials/ovoc1304/ovoc1304_orthologs.aln.fa" download>the
  ortholog alignment</a>.
- Right-click the gene in your exported track and select **Launch → MSA
  view...**.
- On the **Manual upload** tab, choose the file and click **Submit**.
- Drag the alignment to its right end.

The old WormBase protein (second row) breaks off. Yours continues, like every
other species:

![The end of the alignment. The WormBase row stops short, and the corrected protein and five orthologs continue](exon_boundary_view_alignment.png)

To edit your own files this way, see
[Apollo on JBrowse Desktop](/docs/single-user/jbrowse-desktop).

## Why this model is right

These analyses were run outside Apollo.

**RNA-seq reads splice at your corrected site.**

[![The splice acceptor at base level, with the related proteins and spliced RNA-seq reads](exon_boundary_followup_reads.png)](https://jbrowse.org/demos/trich/live/ovoc1304_splice.html)

**The tail is conserved from worms to human.**

[![The last 33 residues of the corrected protein aligned with its orthologs from worms to human; the WormBase protein diverges at residue 65 and stops short](exon_boundary_followup_alignment.png)](https://jbrowse.org/demos/trich/live/ovoc1304_msa.html)

<details>
<summary>More evidence</summary>

**The restored tail (orange) completes a two-helix hairpin.** In humans, a
variant at residue 78 (red) causes the disease MEDS1; the worms have a different
amino acid there. The prediction is only moderately confident.

[![A Boltz prediction of the corrected protein, two helices, with the residues the WormBase protein gets wrong or lacks in orange and residue 78, where the human variant L78P causes the disease MEDS1, in red](exon_boundary_followup_structure.png)](https://jbrowse.org/demos/trich/live/ovoc1304_structure.html)

**The predicted human protein, IER3IP1, folds similarly.**

[![The Boltz predictions of the corrected worm protein, green, and of human IER3IP1, purple, superposed, with residue 78 in red](exon_boundary_followup_superposed.png)](https://jbrowse.org/demos/trich/live/ovoc1304_superposed.html)

**Two gene predictors, AUGUSTUS and Helixer, both miss it.**

[![The corrected and WormBase models above the miniprot, RNA-seq, Helixer and AUGUSTUS tracks](exon_boundary_followup_predictors.png)](https://jbrowse.org/demos/trich/live/ovoc1304.html)

</details>

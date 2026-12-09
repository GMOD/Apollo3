---
sidebar_position: 5
---

import { paperDemoUrls } from '@site/src/demoUrls'

# Fix a splice site that causes a frameshift in a parasitic worm gene

The WormBase model of the _Onchocerca volvulus_ gene OVOC1304 ends its last
intron two bases early, which puts exon 3 in the wrong reading frame and cuts
the protein short.

This tutorial fixes the boundary in Apollo's six-frame display, which works like
the frame lines in Artemis, and exports the corrected model.

![The corrected OVOC1304 model in the six-frame display, above the reference sequence](exon_boundary_final.png)

In this tutorial you will learn to:

- spot a frameshift in the six-frame display
- drag a splice site and a stop codon into place
- check the protein and export the corrected model as GFF3

<a href={paperDemoUrls.exonBoundary}
className="button button--primary button--lg" target="_blank">Open the starting
view</a>

Edits stay in your browser. **Apollo → Undo** reverts the last one.

## 1. Fix the splice site of exon 3

The intron before exon 3 ends two bases early, which shifts the reading frame.
Drag the start of the exon to fix it.

![The uncorrected gene, with exon 3 and its failed check marked](exon_boundary_before.png)

- **Frame rows:** the gene is on the reverse strand, so its exons are in the
  lower gene row and each coding segment is in one of the three frame rows below
  it, where the black marks are stop codons.
- **Exon 3:** its segment is in a different row from exons 1 and 2, and an
  orange **!** marks a failed check at its 5′ end.

Zoom in and drag the boundary:

- Enter `OVOC_OM1b:8966056..8966136` in the location box.
- Drag the right end of the green segment to the left until the readout by the
  pointer shows `8966121`. Press just inside the end, where the cursor becomes a
  resize arrow.

![Exon 3 before the edit, with the AT acceptor and the end to drag marked](exon_boundary_acceptor.png)

- **The acceptor:** the gene reads right to left on the lower row of bases. The
  intron ends in AT, and the next two bases are AG.

![Exon 3 after the edit, one row lower, with the next stop codon marked](exon_boundary_moved.png)

- **Frame change:** the segment turns blue and moves down one row.
- **Missing stop codon:** the old stop codon is out of frame, so a new **!**
  appears at the left end of the segment. The next stop codon in its row is the
  black mark to the left.

## 2. Drag the exon to the new stop codon

With exon 3 in the right reading frame, the protein continues further. Extend
the exon to its stop codon.

- Drag the left end of exon 3 (the blue segment) to the left until the readout
  shows `8966066`, the edge of the black stop codon mark in the same row.
- Drag the left end of the blue segment to `8966066` a second time. The readout
  now says CDS.

![Exon 3 extended to the stop codon](exon_boundary_extended.png)

- **Two drags:** the first moves the end of the exon, the transcript and the
  gene. The coding sequence does not follow the exon, so the second drag moves
  its end.

## 3. Verify your protein

Confirm in the transcript editor that the splice sites and the protein are
right.

- Click exon 3, the blue segment, to open the transcript editor.
- Open **Translation**.

What the editor shows:

- **Exon table:** the last row starts at `8966121` and ends at `8966066`, and
  every splice label is a green GT or AG. Typing a coordinate in one of these
  boxes moves the same boundary as a drag.
- **Protein:** the translation runs from M to a stop codon and matches the
  _Onchocerca ochengi_ ortholog.

## 4. Remove the outdated protein ID

Your corrected transcript and its coding sequence are still labeled
`wormpep=OVP12617`, the ID of the shorter protein from before your fix. Delete
it from both.

- In the transcript editor, open **Attributes**, click **⋯** beside **wormpep**
  and select **Delete**.
- Right-click exon 3, the blue segment, and select **CDS → Open feature
  details**.
- Click **⋯** beside **wormpep** and select **Delete**.
- Close the editor.

## 5. Check your model and export it

Checking and exporting are in the menu of Apollo's standard display, so switch
from the six-frame display first.

- Open the **⋮** menu and select **Display types → LinearApolloDisplay**.

![The track menu with Display types open](exon_boundary_display_menu.png)

- Open the **⋮** menu again and select **View Check Results**.
- Confirm that the table has no rows and click **Close**.
- Open the **⋮** menu, select **Export annotations**, and click **Download**.

To edit your own files this way, see
[Apollo on JBrowse Desktop](/docs/single-user/jbrowse-desktop).

## See what the restored tail does

The analyses in this section were run on the exported model outside Apollo, and
each screenshot opens its result in JBrowse.

| Predicted structure                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Superposed on human                                                                                                                                                                                                                                                                                          |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [![A Boltz prediction of the corrected protein, two helices, with the residues the WormBase protein gets wrong or lacks in orange and residue 78, where the human variant L78P causes the disease MEDS1, in red](exon_boundary_followup_structure.png)](https://jbrowse.org/demos/trich/live/ovoc1304_structure.html)                                                                                                                                                                                    | [![The Boltz predictions of the corrected worm protein, green, and of human IER3IP1, purple, superposed, with residue 78 in red](exon_boundary_followup_superposed.png)](https://jbrowse.org/demos/trich/live/ovoc1304_superposed.html)                                                                      |
| A Boltz prediction of the corrected protein is a hairpin of two helices. The tail the WormBase protein loses, orange, ends the second helix, and residue 78, red, lies in it. In humans the variant L78P at this position causes MEDS1 (microcephaly, epilepsy and diabetes syndrome 1, an autosomal recessive disorder), and the worms have a lysine there. The prediction is moderately confident (mean pLDDT 70). [Open the structure.](https://jbrowse.org/demos/trich/live/ovoc1304_structure.html) | Boltz folds human IER3IP1 into a similar hairpin. The two predictions are superposed on the 54 residues that are helical in both (2.0 Å RMSD); the loops differ, and the predictions are too uncertain to say more. [Open the superposition.](https://jbrowse.org/demos/trich/live/ovoc1304_superposed.html) |

| Protein alignment                                                                                                                                                                                                                                                                                                            | RNA-seq                                                                                                                                                                                                                                                      |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [![The last 33 residues of the corrected protein aligned with its orthologs from worms to human; the WormBase protein diverges at residue 65 and stops short](exon_boundary_followup_alignment.png)](https://jbrowse.org/demos/trich/live/ovoc1304_msa.html)                                                                 | [![The splice acceptor at base level, with the related proteins and spliced RNA-seq reads](exon_boundary_followup_reads.png)](https://jbrowse.org/demos/trich/live/ovoc1304_splice.html)                                                                     |
| In a FAMSA alignment, the tail that the WormBase protein lacks is conserved from worms to human. Residue 78, where the human variant L78P causes the disease MEDS1 (microcephaly, epilepsy and diabetes syndrome 1), is a lysine in the worms. [Open the alignment.](https://jbrowse.org/demos/trich/live/ovoc1304_msa.html) | Public reads that are not in this demo splice at the corrected acceptor and not at the WormBase one. The view groups the reads into spliced and not spliced. [Open the reads at the splice site.](https://jbrowse.org/demos/trich/live/ovoc1304_splice.html) |

| Gene predictors                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [![The corrected and WormBase models above the miniprot, RNA-seq, Helixer and AUGUSTUS tracks](exon_boundary_followup_predictors.png)](https://jbrowse.org/demos/trich/live/ovoc1304.html) |
| AUGUSTUS and Helixer, run on this locus, both miss the corrected model. [Open the evidence tracks.](https://jbrowse.org/demos/trich/live/ovoc1304.html)                                    |

// Links into the hosted Apollo demo. The views come from a JBrowse session spec
// (https://jbrowse.org/jb2/docs/urlparams/). The apolloFeatures parameter
// preloads annotations into the demo's local (unshared) annotation store.

/**
 * Trichuris muris and T. trichiura in a synteny view, with WormBase gene models
 * copied into Apollo, plus a six-frame view of the T. trichiura region
 */
const mainDemoSessionSpec = {
  views: [
    {
      type: 'LinearSyntenyView',
      tracks: [['t_muris_q_trichiura.tblastx.tsv']],
      views: [
        {
          loc: 'TMUE_LG2:14945696-14951483[rev]',
          assembly: 'Trichuris muris',
          tracks: [
            'Trichuris muris-ReferenceSequenceTrack',
            'apollo_track_Trichuris muris',
          ],
        },
        {
          loc: 'TTRE_chr2:4400026-4405813',
          assembly: 'Trichuris trichiura',
          tracks: [
            'Trichuris trichiura-ReferenceSequenceTrack',
            'apollo_track_Trichuris trichiura',
            'trichuris_trichiura.PRJEB535.WBPS19.annotations.genes.sorted.gff3',
          ],
        },
      ],
    },
    {
      type: 'LinearGenomeView',
      assembly: 'Trichuris trichiura',
      loc: 'TTRE_chr2:4401525-4404418',
      tracks: [
        {
          trackId: 'apollo_track_Trichuris trichiura',
          displaySnapshot: { type: 'LinearApolloSixFrameDisplay' },
        },
      ],
    },
  ],
}

/**
 * Gzipped, URL-safe base64 JSON of the gene models (see
 * handleApolloFeaturesUrlParam in jbrowse-plugin-apollo): WBGene00287252 in
 * T. muris, and TTRE1113 and TTRE6225 in T. trichiura
 */
const mainDemoApolloFeatures =
  'H4sIAAAAAAAAA-2YXU_jOBSG_0rk63Q3_oid5I6BWWakHYQ6jEZaFlUhccCaxuk46c4g1P--Sgo0wamNIV3NxXIBpTk9fh_b56v34EKJ7HatRO2V7W-QXN6DhchBAuh1QK4LRgikKYY0YGGWBWHOgQ8ULz7z7yABF5--vF_8eYqAD5q7FQcJuOGytSiFBAkkMaFxTH1Qpj-7f8MAk9gHdaNSmYME-iC7FctccQmS-30r0vaZURM1ayrnZ0cTa0JWTcisif-spIumtGmUuF43vG5XvimKRV2tVcZBcgm-Vqp8l9YcXG02_j492KoYmxUfn3zuC2YoxDvBJEIofIVgv3vSqrpsF0i6ZVHQ_tAoih8NZFp2Hxx5vFI8F1kjKrmom7RZ152rShZClTxvLX5Uqlzx1fbz58nFp_MgJiRud2vzGp0XKpV1psSqeS73N2gRvDUwCNp7fLn1-HK3IGCQwuGFY65BwKyamFsQDDWRKKRs2iCIrIojN8URRcy0i29WHFsVx_-H7VvDFtnCFh1C0CmXPPn6rv0TBChiKNR06E9r_n3NZcZNe3stqu3hX4KVqhou5CKrciFvOgfVouGqfPr80GLR1e8rH2RrJR4k7NGYLkVajyrYbK78XmPRtK_EWqVac5HR4V3mw-biYv5-kd2qPd0FIQGkGD1cZkKCCDFbHdcW1NLqiIVZUj-vTiEpL2yS8sIiqZ-kNEkwCrBzxC9EuapUsw3M3Q1uF0paARBCvGhgW952uUzbysC62YEjWczIjgzBlvNAZMhIBq1k0I2M4ijakVESHu7MsJFMa3RHLNzIQti7jZTC4GBkxEimNcQjFm5klNIeGWPurcBLyUIjGbGSEUeyCOMeWRQf7syokSy0koWOZDHpZRAWBIc7M2Yk04bcEQsnMhb0cyPD6HAZJDKSaVPCiIUbGaZxjyxkh8v6sZFMmyZGLNzIKOxlfcao-3cAL67UgRFNGztGLNzQIoQNfdGkaOYuJLWipRa03kjVtVdRj4zF7Qg7DVmW130wh0Fjj8OmNwL1_T4bfqZcsu3Ynxbbt5JlaNls_OGJ5eHwxApbk_5sbkAo7mUQCtte6_HIZqNduraiVolGLJwGh7dr4trkMGLhFLRDTQSFwVDTFFFLEQoXDRq2odpmaqPDiIUTGunas0e0cNCsTY2GjGja7DBi4YQWRoiZbtKUaNCIpg0PIxYuqRZh0p-KIJ2O7DHXPoBNnmuf_OoZsPdIyKJq3y55c1vlyUfZcHWuKi_NMl7XopLJx_N5EMCIRV7Ot-7bd_8SMvMKIW-48r3j4w_Hs3b_vL-l2RHEMMADR3P-D1c193bq05r73vzsaJbzFZc5l413cnbkrarlXclVWttXQSGGZLDKSVWmQnpV4a3lN1n9kF6xlt2Xgd7Jlz8IgvELnDI0dHp6dDpbKT4TsuE3nbB8u4zNFaYRC1-ynfV6xVWRlmJ5Z3VKcBigIfTZ0e_z4c71HBrjKLPGUeZWbAgk-I0FUBtYRizcMvJAE6H9PmratAUtxUabWEYsHIsNJP9NsYGWYqONLCMWv2ixgZZio40sIxYuxYag_gB9wGIzfWP_5HdfsYEuxSaMhon242OC9b0sbdLlXSMyL6uUvRJMV7gQxmxYuMR1JdfZkrd59cNsKb655etfv0jh2ETsBPuaijfhKNjewX130zoKXm3-BRgNagm1IgAA'

// encodeURIComponent rather than URLSearchParams, which encodes spaces as "+"
function buildUrl(path: string, params: Record<string, string>) {
  const query = Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&')
  return `${path}?${query}`
}

// The pathname:// prefix stops Docusaurus from treating /demo/ as one of its
// own pages and removing the trailing slash (the site uses trailingSlash:
// false). The server redirects /demo to /demo/ but drops the query string.
export const mainDemoUrl = buildUrl('pathname:///demo/', {
  session: `spec-${JSON.stringify(mainDemoSessionSpec)}`,
  sessionName: 'Apollo demo',
  apolloFeatures: mainDemoApolloFeatures,
})

// Demos for the use cases in the 2026 Apollo 3 paper, served from
// /paper_2026/. The demos page links to these with plain <a> tags, so they
// don't need the pathname:// prefix.

/** Three-way synteny between Trichuris muris, T. suis, and T. trichiura */
const multiGenomeCurationSessionSpec = {
  views: [
    {
      type: 'LinearSyntenyView',
      tracks: [
        ['t_muris_q_suis.tblastx.tsv'],
        ['t_suis_q_trichiura.tblastx.tsv'],
      ],
      views: [
        {
          loc: 'TMUE_LG2:26024044-26029767',
          assembly: 'Trichuris muris',
          tracks: ['apollo_track_Trichuris muris'],
        },
        {
          loc: 'T_suis-1.0_Cont18:290293-296016',
          assembly: 'Trichuris suis',
          tracks: ['apollo_track_Trichuris suis'],
        },
        {
          loc: 'TTRE_chr2:22209825-22215548[rev]',
          assembly: 'Trichuris trichiura',
          tracks: ['apollo_track_Trichuris trichiura', 'TTRE_all_isoseq.chr2'],
        },
      ],
    },
  ],
}

/** Gene models for the multi-genome curation demo */
const multiGenomeCurationApolloFeatures =
  'H4sIAAAAAAAAA7WWXW-bMBSG_8p0rlkF_gCbu7WderNO1ZppF1GEHGNaS8FQY7RWFf99crKu0CSQtBkXQdE59nle6_g9PMPMannfWt18Kv0vpPNnyHQOKcSCUJ6TuODFklBcRCSMCMkZBGBVcaseIIXZ9c-v2bcrBAG4p1pBCnfKKAig1AZSFIeIMEwDKMXj5i_HLAmgcVaYHNIoAHmvV7lVBtLnfRUTHxtlSsaZyh_fv5yYCU0yoXEm9ViZESbCGB4wCeesXrZONb7yXVFkTdVaqSCdw6_KlueiUbDoumAfD54kxscRM5qQHjGL4xMTk0liciRxgqI-McPotMR0kpgeR8wRD8c69cPE8SRxPE58cXl7zNU6DDhYRzzV3BdI12VR6J8kDqOXBCPK9cId4dqqXEunK5M1TrjWGxvcCOu0WK2eMlmZQttS5T73d2XLWtWbnW7S2fVNyBDF_ty69xDPrDCNtLp2b8HPptA3CacGulJGpb_O_SsMESc0wW85tqONemiVkWrslJe62rTBHGpbOaVNJqtcm7v1BlXmlC3_rR9mZOtBsQhAtlb_RdjDKFZaNDsJum4R9CZY0-4YYBzFBCEsl7EUcYSVXA4aOvOLPkdnYXZRGRexPZOMk4Sjl8bmlDI2MTG2yoq3N21HxmFgg3H2cbAtC9iRcRjYwL2GYIRxfrQRZLqsK-s2t_S1nX2Z9JJHLAspD-lZ1He4Lfitr4cdGe-Sxyl-PfcwJv9LHhqVxyblsXfJo8R30r62OqE8PCqPT8rjB8rrD6qJS_MBdTJveuKOcOw9-7nXWdLfdmjepyzoXe_AUqP-33WL7g_MAqoBXgwAAA'

/** Human gene LRRC42 with long-read RNA-seq and other evidence tracks */
const deepEvidenceTracks = [
  'apollo_track_Homo sapiens',
  'ont-Crg-CapTrap_HpreCap_0+_Brain03Rep1',
  'pacBioSII-Cshl-CapTrap_HpreCap_0+_Brain03Rep1',
  'recount3_havana_annot.bed',
  'ctssTotalCounts.fwd',
  'atlas.clusters.2.0.GRCh38.96_sorted.bed',
  'multitrack-1747301946690',
  'gwipsvizRiboseq',
  'appris_method.proteo',
]

/** Gene models for the deep evidence demo */
const deepEvidenceApolloFeatures =
  'H4sIAAAAAAAAA-WaW2-jOBiG_0rk68zI50P2atRWMxeratXsXVVFgJ0UbQIZoFWrqv99BWkSQjHGCclIM5cc2u_zY4zf9yVv4Ee6Skd5sI5NkoPJ_RuYxRpMAA8oC-CcE8nFHHKCiEJzZhQYg8zMp-YnmAAExqB4XRswAQuTGDAGqzgBE0YU5ZDSMVgFL9Uhl4jLMciLLEg0mKAxiB7jpc5MAiZvllIhKa91NRMSSzOru9tvh80IftAMhJ7NBMzVTMAszZiXNLE3Qzmj6qCZoCiyOHwqTF6WXMznszx9yiIDJvfgMXgOkgA8jKvzSbCqzt7cTm8ghBBRKDCT5eUoTfIiLp6K-Lm6BZYnTZKbVbicmUTP1o9BXl35guqXmqdf0qQadGuRLEj-Ky9Vtz6bLI_TpDwm4OH9fWzjxJ0keU-SQkhRIykkRkORJEoxgs9Mcl9kSxI3SKJOksJJUvQjyZCSbE-SYSrwQCShEFgQ5EcS-4Gs1diCJF4gpROk7AlSIiprICWWcFCQcAiQuJMjrHOkXhyVk6Nt-2hw5JCw2gPJIRV0SI5Y-XFsX9mdHDclthyZF8fAyTHoyRFDQmocMcKDLmzsudnAVo6d6xofbDXci2Po5Bj25YhV_XnEFA61aW8GyYfgCDs58jpH4cUxcnKMenLkhxw5Gez9SJhETHlu2e3r2saxVmLLUXpx1E6OuidHwTntUrQnSB9MlIKez6NF-liVz77GFqRqgOSdII0TpLGAvLqeHgofpWochSLHruvNCK-up5Ob2-k_1bJjSEpWrbR1lhYmrmFo3tB8hN79S5dN51EWr4uyg383Cx8Rxmlzqv--u7ui-AvezEAYpxs297s2o1THyaJ6BCKdf4zs6nrKJPtazWkRLMpzC5NEqTazMMjjqDq_62E_1GYnfVdL6Jzk0DbJn_2fpAeqjGFfM0qdzdDe_q_eDOUIDbZ0KWOQ0XP7v10Rm__rnlankw57O2laF9vDOulykOf2f_siR_m_0Omkw95OWnJUd9JKDuakq0F6-r_jSB5vAEOnkw7_WCft9852OunwaCfNhgJZPS3U07n4OcBaiaMcYOh00qHNSXcKnFMwtggcwiFFqkPg7G84k8AhAhEurQIHOwWOXbHs_3XtnvxpvU6zYrY0z2bZ9p5hXdOqncZe24z9J0lDyok8JV-PnPoqsumrTxvxQTN-G_F2TbkCWUY5FecOZHdFjoq2o7mT6PwC20g_or9oO_FSOBo61wu8QDDrA_TSAa2XztHIyRNdIKD14HnxoNZL7mjs5IkvENT68Lx0YOsle7Tzk6-2ffIdMrD14Xnp4NYrANfO1EL3TC1OCm778fw1Aa5XEK6d2YXumV18DnAb-u10nhSW7xTP_cgzyK3VOCoR184IQ9sijAGD3HaebX4HSSRZl9_Z3VAjQHv4na4WWn0PUhgTq-9Bgwa7493xOotXQfbqME673rqMU1NZy67nxDhfZMb2ImsxTuJAuHgbJ-38rKh7flZsNDNogikEQmfP3fZFjsqCtfPDou75YfE3TDD9nJLz06Lu-Wnx90sw_SySMxXRPVORP_u3QNqZheieWchnq-khlVwvScgEHkRyWpPgfYmjLJFxRiDGFoF0K6QTMLYpI6k-wlKbMtrdcKYkmFKqpLAqInpCErz_112CpnVaT5B95S-qy-F9r3pAqMwE2ofnHJo2m6Y_OluapyhOzCiLo8dRZtYmKEZRmhRBnMTJYkTx6H5atTj58f32ajR9XYXp8q9vUVQdT7AUCj9UrZjE7GE1G12mizjatXo41Fn1p4_pKp1tf3reoCdKfA_v_wNgzDUjoC4AAA'

/** Gene models for the single local genome demo */
const singleLocalGenomeApolloFeatures =
  'H4sIAAAAAAAAA83XQW-bMBQH8K8yvTOabOzYwG3tpJ22VOu0HqII2cZJLQVDDXSdIr77RLJ1YRV4JBxyQvBsvZ8w_lvsYWnVY6G0U-Ldc7F7bnZNBclqD6nJIAEm6EJgHquIS4IIUTGOEJIEAnB6c6-fIIHl9-VtuvwcQgD1z1JDAlttNQSQGwtJSCLCGA4DyMXL8TZmBAVQ1U7YDBIcgHo0u8xpC8l-oKOQXW3MJOS4Kf_65cPMJuI1ed6TfinsiIkxFvdMoq6dkU2tq67zdrNJq6JxSkOygofC5Tei0rBu22DIQ71iOlHMGT0VRzScV7zwihfTxBFl6EQcMbSYV8y8YjZRzCk_FUcUzSvmXjGfKI5Ddrq30NxfReQVR9PEcdgXE4LnFcdecTxRTDkey6-LxcIrFuPi24_3UwL3_8DBodKpVl2DpGvLSYjFn5IV-WFKr1A6nRlVm8KmVS3qwxEHd8eHOutG_ChcXuryOPMOUx7z7u2057i-OWEr5UxZ_-W9x4PAY2kAMLQ8MvQtjwynHYgR5ZceiMr7yaipYd0zzR_WmVecXVlYa69YX1lYb7zizXWFtUTevYWuK6wl9orxpLD2hcFlYS2HslCeG9bxnGEth8NaDoX1-YBP2urk4aa7IBRSign6t_vbaqWfGm2VfgPsitIUx1VdQemKWhubqiIzdnuYWaS1dvnrxP6I9PDrtg5ANc787j2AEzsjqn7rtl23vwAIm4j2Ug4AAA'

const trichHosted = 'https://jbrowse.org/demos/trich'

/**
 * Trichuris trichiura TTRE4102 with the WormBase gene models, a StringTie
 * transcript and Iso-Seq reads, flipped so the reverse-strand gene reads left to right
 */
const geneModelCorrectionSessionSpec = {
  sessionTracks: [
    {
      type: 'FeatureTrack',
      trackId: 'ttre4102_stringtie',
      name: 'StringTie (Iso-Seq reads)',
      assemblyNames: ['Trichuris trichiura'],
      displayDefaults: { geneGlyphMode: 'all' },
      adapter: {
        type: 'Gff3Adapter',
        gffLocation: hostedLocation('ttre4102/ttre4102.stringtie.gff3'),
      },
    },
  ],
  views: [
    {
      type: 'LinearGenomeView',
      assembly: 'Trichuris trichiura',
      loc: 'TTRE_chr2:9256501-9269000[rev]',
      tracks: [
        {
          trackId: 'apollo_track_Trichuris trichiura',
          displaySnapshot: { heightPreConfig: 70 },
        },
        {
          trackId:
            'trichuris_trichiura.PRJEB535.WBPS19.annotations.genes.sorted.gff3',
          displaySnapshot: { height: 80 },
        },
        { trackId: 'ttre4102_stringtie', displaySnapshot: { height: 45 } },
        { trackId: 'TTRE_all_isoseq.chr2', displaySnapshot: { height: 190 } },
      ],
    },
  ],
}

/**
 * Human IFT25 5' end with long reads, CAGE and the Ensembl genes, flipped so
 * the reverse-strand gene reads left to right
 */
const alternativeFirstExonReads = {
  height: 70,
  coverage: { height: 30 },
  junctions: { placement: 'auto', labels: { show: true } },
  pileup: { show: true, mark: { height: 3 }, mismatches: { show: false } },
}

const alternativeFirstExonSessionSpec = {
  sessionTracks: [
    {
      type: 'FeatureTrack',
      trackId: 'ift25_stringtie',
      name: 'StringTie (PacBio and ONT reads)',
      assemblyNames: ['Homo sapiens'],
      displayDefaults: { geneGlyphMode: 'all' },
      adapter: {
        type: 'Gff3Adapter',
        gffLocation: hostedLocation('ift25/ift25.stringtie.gff3'),
      },
    },
  ],
  views: [
    {
      type: 'LinearGenomeView',
      assembly: 'Homo sapiens',
      loc: '1:53945450-53946450[rev]',
      tracks: [
        {
          trackId: 'apollo_track_Homo sapiens',
          displaySnapshot: { heightPreConfig: 125 },
        },
        {
          trackId: 'pacBioSII-Cshl-CapTrap_HpreCap_0+_Brain03Rep1',
          displaySnapshot: alternativeFirstExonReads,
        },
        {
          trackId: 'ont-Crg-CapTrap_HpreCap_0+_Brain03Rep1',
          displaySnapshot: alternativeFirstExonReads,
        },
        { trackId: 'ift25_stringtie', displaySnapshot: { height: 45 } },
        { trackId: 'ctssTotalCounts.rev', displaySnapshot: { height: 45 } },
        {
          trackId: 'Homo_sapiens.GRCh38.115.genes.sorted.gff3',
          displaySnapshot: { height: 70 },
        },
      ],
    },
  ],
}

const alternativeFirstExonApolloFeatures =
  'H4sIAAAAAAAC_8WYTW8bNxCG_4qxZwfgcDj8cE5B2ia9-FDnZgQGP4bOAtLKlZQigeH_3pFsQCtYdNdyoegk7r7afTiceTnUffd5MV-creJdz8Oqu7i-72760l10RgNj0oZMVD5gzlo7o2ruzrsl1yv-WzQgg_XPO5avtzywjOb90F0QBrDkUIbxx3ZoyIZw3q3WyzjIw9_BeZe_9bOyZJHfdypWY2uK1iNaThByCAwlb-490jQVh2nmf11-eImGnG7TsNIYfWJffcHogs7VVEy8o2kqDtPwj8XQpgEHYPdp4nq97NP3Na8277yt9Wa1-L7M8qzr7lv8Jw6x-_rwILpsLMcMiaAqAlOSZURHO9KmYhKpxqBGpDI07jhS41iXkovBqGsGC6gKhKh2pE3FNFKPDkak3hh1HKmkF_icvCZLnkMIxREXdDvSpmISKSqFfkeKCgwdR8pAVvmSAhQK2dciAbQEMMrTlmIaaQjejKpGqXDk6msjJZKNkVw03lRXisnGKb0jbSomkUpBk3mxvqeSEiLVrIzWhYl8zUX5bO0opk3FYdKPv13tlb7zYS-k_ijQh2nC8-31Ic63V__844umd1qZzY3ULx4Jr7u75WLN_XCTF6Ufbjc3NzyrvOzv1ts5X3e_X159UZuPVBk6_xSraqNH0Mo5IjEYDN4mNmYUq5ZikmvrTfZO3kOcwxJSzpECaS2-ZRUqT2lH01RMc5h9Gg3OvqIaZG_leZrdjHMtG181RaRSFHiJjTc6mVB3xE3FCdz7EHEqKjKwM4jVQEbgGGMtI-Km4gQufog4kPgKirmkgJRtMRZyiTDK0abiBG5-iNhThIBMsh3KrhKkfigH8YkdcVNxAlc_RFxQklRaxGKkIfOFIJqkkUee2VQc5-7PfOC1xEA5SZeBucaiXEheXEDJ4u-Im4opLq-lw1NHu_xz4IfX_eCw68MbXB-CnAbMU0Whcz4iy2Jmq3JSQJ6ojla7qZjm-kio91Yb1AuuX1M1wUatUnauoPZR2pw86taaiokeukfzhg5YSrRutsLoZANSQlVCybngyO1bihN3wKkmtNZZpUmKVapWshm0KyOXbylO3AF7CVmKgbwDn4IrLAeHmMto9ZuKE3fAiWuUtzubxP5qDCj2p834pNZUHOmRcOz5x0N0PkM2xJs0CnIoSyqNzz8txSRvRO_1r-6A8a0dsHva-TRRwGxYs3RmBRzVIAfC0bmmqZjmhUGcaxwsUC94YbCSr1CN8ax8heCMLJJ0uiNnbimmOcw-zRvqFoAZVbROp8gqIWeOoPzoH5am4ri6fRa3ydVQIcvElSq1uEIJU6oxjf-ZaiqmVINYIfhfXQ36rdVg_58m5T8xCj9C9LLYIugH4aqzeMuzWVyebSHvFsv1maaz66vtmy8-f7r8eHb1c54Ws_cfct6OL7TsVuHrloEH3k3p03ZKyoN3ajOlrw__Ajeg3FAeFQAA'

const gap43FirstExonReads = {
  height: 132,
  forceLoad: true,
  coverage: { height: 40, encoding: { y: { scale: { type: 'log' } } } },
  junctions: { placement: 'below', height: 64, labels: { show: true } },
  filter: [{ field: 'junction.reads', gte: 20 }],
  pileup: { show: true, mark: { height: 2 }, mismatches: { show: false } },
}

const gap43FirstExonSessionSpec = {
  views: [
    {
      type: 'LinearGenomeView',
      assembly: 'Homo sapiens',
      loc: '3:115600001-115625000',
      tracks: [
        {
          trackId: 'apollo_track_Homo sapiens',
          displaySnapshot: { heightPreConfig: 84 },
        },
        {
          trackId: 'pacBioSII-Cshl-CapTrap_HpreCap_0+_Brain03Rep1',
          displaySnapshot: gap43FirstExonReads,
        },
        {
          trackId: 'ont-Crg-CapTrap_HpreCap_0+_Brain03Rep1',
          displaySnapshot: gap43FirstExonReads,
        },
        {
          trackId: 'ctssTotalCounts.fwd',
          displaySnapshot: {
            height: 40,
            encoding: { y: { scale: { type: 'log' } } },
          },
        },
        {
          trackId: 'Homo_sapiens.GRCh38.115.genes.sorted.gff3',
          displaySnapshot: { height: 48 },
        },
      ],
    },
  ],
}

const gap43FirstExonApolloFeatures =
  'H4sIAAAAAAAC_8WVW2vbQBCF_4rZZxdm9jK76z6FtCRPodR9M8bs1RHEkmsrbULwf-9KKdghETGxIXryeI-03x7NHD2x62bVjLZuXaV6yyazJ7aoIpswAYiUrM0mSS0VJZ6Nd8KxMdukPE2_O00p2sd1Kj-XqU6lWlU1myAq4kKBLbV76GvNUVoYs227cXV5PI6Za9tN5e_bVHZ9YsucF9vmfhPKw2asoKSVv1vcuj-udmw-7tdrt-pXry5-SNH96avmefsZW2-aNlX1IjSxqpfdYkzbsKnWbdXUnWC5af62tyO33Tahcm2Ko_-3jKQYzab91pPrq5vL0fRx5Zu7rxch9PVEooR5z1DO2JszY99vplfQXag5cGDz3ZiF2-oublLdHUejB2VdsETRWiqGKBs4qG7t2d9Bxdv-rn7eXLzjrxHn9PcLB3zX4263Z5f3vvzqfRGgkMtXvhjUmryxCZEThJiDI8zJ7n0ZVLztS3oor3fYl1JrtB_2ZVfwjfaK2xREArSxvCgTQ9DeHyAPKY5D1gTID5A1EcJJyEl7E6LNGaJ1oHIUZLgisUceVByFXHpeW3G27uuQycVEBN7IYBwK44LLpLXcIw8q3ka-_DZ92RdkXswLGMNPIO47A0kbkJaciiUIVCahJYd82MwDig8P-XlDtAw5P2XIrSjHezXkykkfTFA6eMvJI4kIJeZo78ug4rOGHCMCGCltjslKH1XEyNEe5PWg4jhkEorDATIJi3TakIMrjiUdhSk0zucsXAjpAHlQ8Vm55IIACBTAYLHOYYiYVUbYIw8qPpxL9lRkXnxL5TOvZfJE0ntXEsgeIg8ojsqlEgjanDWXdrv57h8BT_1R1gkAAA'

/**
 * Onchocerca volvulus gene OVOC1304 (WBGene00238113) in the six-frame display
 * with the reference sequence, for the exon boundary worked example
 */
const exonBoundarySessionSpec = {
  views: [
    {
      type: 'LinearGenomeView',
      assembly: 'Onchocerca volvulus',
      loc: 'OVOC_OM1b:8966001-8967050',
      tracks: [
        {
          trackId: 'apollo_track_Onchocerca volvulus',
          displaySnapshot: { type: 'LinearApolloSixFrameDisplay' },
        },
        'onchocerca_volvulus.PRJEB513.WBPS19.genomic-ReferenceSequenceTrack',
      ],
    },
  ],
}

/** The WormBase ParaSite WBPS19 model of OVOC1304 */
const exonBoundaryApolloFeatures =
  'H4sIAAAAAAAC_62UXW_bIBSG_8rEdTYBtsHkbu2kXW2p1mm9iCqLj0OKZOMU465V5P8-nHRNss1RG-3KPpz38D4c0Nmghdd3rYag5buHtn7o675D8-UGVc6gOVLESGaogrKgjIhc25JpZnI0QwHsNdwnzeLH4rJafCEqLcanNaSlFXhIUeM8mpeCMYJZiuTjLhIlmaEuBumTxfv0r-9cbQIk8QZxQwnOFOXCaIyNpaWQ0mI15nZMk4rTTM23rx_PZJKqELnKtC5wqQvClWTE6ELvmSYVp5ngsfXTTIRmx0wyxuBUH6EbnVfWVl3bB512WqKbNjQXsgN0OwwzhGUBRJWqtIrhHGOJhRKcHRBPKt5GXHB6QMx4cS6xkcBtnvGcWmZFYYhRGRWZ3BNPKt5GXApy6t5fT6wVLjDPCTZYpofIFQNriaZ74knFaeLLT9dveKivA55tMyPVctx_PtqSDOe_M14224rD9XUA43R0ra-6KON2MKArGaKTdf1U6dZbFxowo_ZnclrDerfFFUnDgo9dGs7h-54O1-ng1vEF8wOZAt1l_qf95zS85jcX4wdjmpWEZH-a_53t4L4Hr-GfjVSu3V3tMvW0jeB8ap5xfrWtbKsIoXkpPFZU21GaZLoP7tl7Ak7WTnbH1sNwO_wC_69SqOMFAAA'

const arcsOverCoverage = { junctions: { placement: 'overlay' } }

function hostedLocation(path: string) {
  return { uri: `${trichHosted}/${path}`, locationType: 'UriLocation' }
}

const trichiuraTrack = (track: Record<string, unknown>) => ({
  ...track,
  assemblyNames: ['Trichuris trichiura'],
})

/**
 * The unannotated Trichuris trichiura gene beside D918_05905's ortholog, with
 * the WormBase models, the evidence tracks and two gene predictors, plus a
 * base-level view of its 5′ end, for the missing gene worked example
 */
const missingGeneIsoSeqTrack = {
  trackId: 'TTRE_all_isoseq.chr2',
  displaySnapshot: { height: 115 },
}

const missingGeneEvidence = [
  ['missing_gene_stringtie', 'StringTie (Iso-Seq reads)', 'stringtie'],
  ['missing_gene_miniprot', 'miniprot (T. suis protein)', 'miniprot_suis'],
  ['missing_gene_helixer', 'Helixer (invertebrate model)', 'helixer'],
  ['missing_gene_augustus', 'AUGUSTUS (Brugia parameters)', 'augustus'],
]

const missingGeneSessionSpec = {
  sessionTracks: missingGeneEvidence.map(([trackId, name, file]) =>
    trichiuraTrack({
      type: 'FeatureTrack',
      trackId,
      name,
      adapter: {
        type: 'Gff3Adapter',
        gffLocation: hostedLocation(`missing_gene/${file}.gff3`),
      },
    }),
  ),
  views: [
    {
      type: 'LinearGenomeView',
      assembly: 'Trichuris trichiura',
      loc: 'TTRE_chr2:22209701-22211400[rev]',
      tracks: [
        {
          trackId: 'apollo_track_Trichuris trichiura',
          displaySnapshot: { heightPreConfig: 50 },
        },
        {
          trackId:
            'trichuris_trichiura.PRJEB535.WBPS19.annotations.genes.sorted.gff3',
          displaySnapshot: { height: 40 },
        },
        ...missingGeneEvidence.map(([trackId]) => ({
          trackId,
          displaySnapshot: { height: 45 },
        })),
        missingGeneIsoSeqTrack,
      ],
    },
    {
      type: 'LinearGenomeView',
      assembly: 'Trichuris trichiura',
      loc: 'TTRE_chr2:22211060-22211115[rev]',
      tracks: [
        {
          trackId: 'apollo_track_Trichuris trichiura',
          displaySnapshot: { heightPreConfig: 60 },
        },
        'Trichuris trichiura-ReferenceSequenceTrack',
        missingGeneIsoSeqTrack,
      ],
    },
  ],
}

/**
 * Evidence tracks for the peptide worked example, added as session tracks
 * from jbrowse.org/demos/trich: the aligned T. muris proteins, the T. muris
 * peptides encoded at the locus, Cactus phyloP and RNA-seq reads of the locus
 */
function peptideSessionTracks(peptidesBed: string, rnaseqBam: string) {
  return [
    trichiuraTrack({
      type: 'FeatureTrack',
      trackId: 'tmuris_miniprot',
      name: 'T. muris proteins (miniprot)',
      adapter: {
        type: 'Gff3Adapter',
        gffLocation: hostedLocation('broken_genes/tmuris_miniprot.gff'),
      },
    }),
    trichiuraTrack({
      type: 'FeatureTrack',
      trackId: 'tmuris_peptides',
      name: 'T. muris peptides (spectra)',
      adapter: {
        type: 'BedAdapter',
        bedLocation: hostedLocation(`broken_genes/${peptidesBed}`),
      },
    }),
    trichiuraTrack({
      type: 'QuantitativeTrack',
      trackId: 'trichinellida16_cactus_phylop',
      name: 'phyloP, 16 Trichinellida genomes (Cactus)',
      adapter: {
        type: 'BigWigAdapter',
        bigWigLocation: hostedLocation(
          'conservation/trichinellida16.cactus.phyloP.bw',
        ),
      },
    }),
    trichiuraTrack({
      type: 'AlignmentsTrack',
      trackId: 'ttre_rnaseq_ERR1200730',
      displayDefaults: arcsOverCoverage,
      name: 'T. trichiura RNA-seq (ERR1200730)',
      adapter: {
        type: 'BamAdapter',
        bamLocation: hostedLocation(`broken_genes/${rnaseqBam}`),
        index: { location: hostedLocation(`broken_genes/${rnaseqBam}.bai`) },
      },
    }),
  ]
}

const peptideEvidenceDisplays = [
  { trackId: 'tmuris_miniprot', displaySnapshot: { height: 45 } },
  { trackId: 'tmuris_peptides', displaySnapshot: { height: 105 } },
  {
    trackId: 'trichinellida16_cactus_phylop',
    displaySnapshot: {
      height: 60,
      mark: { extent: 'none' },
      encoding: { y: { scale: { domainMin: -0.5, domainMax: 2 } } },
    },
  },
  {
    trackId: 'ttre_rnaseq_ERR1200730',
    displaySnapshot: {
      height: 170,
      coverage: { height: 50 },
      junctions: { placement: 'auto', height: 40, labels: { show: true } },
      pileup: { show: true, mark: { height: 3 } },
      filter: [{ field: 'junction.reads', gte: 2 }],
    },
  },
]

const trichiuraAnnotationsDisplay = {
  trackId: 'apollo_track_Trichuris trichiura',
  displaySnapshot: { heightPreConfig: 40 },
}

const trichiuraWormBaseDisplay = {
  trackId: 'trichuris_trichiura.PRJEB535.WBPS19.annotations.genes.sorted.gff3',
  displaySnapshot: { height: 50 },
}

/**
 * Trichuris trichiura TTRE1953, whose WormBase model lacks the 5′ two thirds
 * of the protein, with StringTie transcripts assembled from the RNA-seq and
 * the peptide evidence
 */
const truncatedGenePeptidesSessionSpec = {
  sessionTracks: [
    trichiuraTrack({
      type: 'FeatureTrack',
      trackId: 'ttre1953_stringtie',
      name: 'StringTie transcripts (ERR1200730)',
      adapter: {
        type: 'Gff3Adapter',
        gffLocation: hostedLocation('broken_genes/TTRE1953.stringtie.gff3'),
      },
    }),
    ...peptideSessionTracks(
      'TTRE1953_full.peptides.bed',
      'ERR1200730.TTRE_chr3_scaffold1_2510000_2530000.bam',
    ),
  ],
  views: [
    {
      type: 'LinearGenomeView',
      assembly: 'Trichuris trichiura',
      loc: 'TTRE_chr3_scaffold1:2514200-2526400',
      tracks: [
        trichiuraAnnotationsDisplay,
        trichiuraWormBaseDisplay,
        { trackId: 'ttre1953_stringtie', displaySnapshot: { height: 70 } },
        ...peptideEvidenceDisplays.filter(
          ({ trackId }) => trackId !== 'trichinellida16_cactus_phylop',
        ),
      ],
    },
  ],
}

/**
 * The unannotated Trichuris trichiura paralog of TTRE3906 with the same kinds
 * of evidence
 */
const missingGenePeptidesSessionSpec = {
  sessionTracks: peptideSessionTracks(
    'TTR_like_new.peptides.bed',
    'ERR1200730.TTRE_chr3_scaffold4_45000_58000.bam',
  ),
  views: [
    {
      type: 'LinearGenomeView',
      assembly: 'Trichuris trichiura',
      loc: 'TTRE_chr3_scaffold4:50250-52450[rev]',
      tracks: [
        trichiuraAnnotationsDisplay,
        trichiuraWormBaseDisplay,
        ...peptideEvidenceDisplays,
      ],
    },
  ],
}

/**
 * RAD52 on haplotype 2 of HG02965 (HPRC release 2), which carries a tandem
 * copy of exons 2 to 7, in a synteny view against the same gene in GRCh38.
 * Each assembly is a region loaded as a session assembly: 105 kb of
 * CM087394.1 (913,901 to 1,019,000) and 85 kb of GRCh38 chr12 (910,000 to
 * 995,000). The alignment covers the whole locus, and links the one GRCh38
 * copy of exons 2 to 7 to both copies on the haplotype. The haplotype row has an Apollo track, the three
 * released annotations of the haplotype, the StringTie transcripts the model is
 * built from, and the HG02965 Kinnex reads StringTie assembled them from.
 */
const pangenomeAssembly = 'HG02965 haplotype 2'
const pangenomeReference = 'GRCh38 (RAD52 region)'

const pangenomeTrack = (track: Record<string, unknown>) => ({
  ...track,
  assemblyNames: [pangenomeAssembly],
})

const pangenomeAnnotations = [
  ['rad52_liftoff', 'RefSeq lifted (HPRC Liftoff)', 'liftoff_refseq'],
  ['rad52_cat', 'GENCODE projected (HPRC CAT)', 'cat_v1.3'],
  ['rad52_ensembl', 'Ensembl (HPRC gene set)', 'ensembl_2024_10'],
]

const pangenomeSequence = (name: string, trackId: string, file: string) => ({
  name,
  sequence: {
    type: 'ReferenceSequenceTrack',
    trackId,
    adapter: {
      type: 'IndexedFastaAdapter',
      fastaLocation: hostedLocation(`pangenome/rad52/${file}`),
      faiLocation: hostedLocation(`pangenome/rad52/${file}.fai`),
    },
  },
})

const pangenomeReads = (trackId: string, name: string, file: string) =>
  pangenomeTrack({
    type: 'AlignmentsTrack',
    trackId,
    name,
    displayDefaults: arcsOverCoverage,
    adapter: {
      type: 'BamAdapter',
      bamLocation: hostedLocation(`pangenome/rad52/${file}`),
      index: { location: hostedLocation(`pangenome/rad52/${file}.bai`) },
    },
  })

const pangenomeDuplicationSessionSpec = {
  sessionAssemblies: [
    pangenomeSequence(
      pangenomeAssembly,
      'HG02965_hap2-ReferenceSequenceTrack',
      'locus.fa',
    ),
    pangenomeSequence(
      pangenomeReference,
      'GRCh38_RAD52-ReferenceSequenceTrack',
      'grch38_locus.fa',
    ),
  ],
  sessionTracks: [
    pangenomeTrack({
      type: 'ApolloTrack',
      trackId: `apollo_track_${pangenomeAssembly}`,
      name: `Annotations (${pangenomeAssembly})`,
      category: ['Apollo'],
    }),
    ...pangenomeAnnotations.map(([trackId, name, file]) =>
      pangenomeTrack({
        type: 'FeatureTrack',
        trackId,
        name,
        displayDefaults: { geneGlyphMode: 'all' },
        adapter: {
          type: 'Gff3Adapter',
          gffLocation: hostedLocation(`pangenome/rad52/${file}.gff3`),
        },
      }),
    ),
    pangenomeTrack({
      type: 'FeatureTrack',
      trackId: 'rad52_stringtie',
      name: 'StringTie transcripts (HG02965 Kinnex reads)',
      displayDefaults: { geneGlyphMode: 'all' },
      adapter: {
        type: 'Gff3Adapter',
        gffLocation: hostedLocation('pangenome/rad52/kinnex_stringtie.gff3'),
      },
    }),
    pangenomeReads(
      'rad52_kinnex',
      'Kinnex long reads (HG02965, HPRC release 2)',
      'kinnex.bam',
    ),
    {
      type: 'FeatureTrack',
      trackId: 'rad52_grch38_refseq',
      name: 'RefSeq RAD52 (MANE Select)',
      assemblyNames: [pangenomeReference],
      adapter: {
        type: 'Gff3Adapter',
        gffLocation: hostedLocation('pangenome/rad52/grch38_refseq.gff3'),
      },
    },
    {
      type: 'SyntenyTrack',
      trackId: 'rad52_hap2_vs_grch38',
      name: 'HG02965 haplotype 2 vs GRCh38',
      assemblyNames: [pangenomeAssembly, pangenomeReference],
      adapter: {
        type: 'PAFAdapter',
        pafLocation: hostedLocation('pangenome/rad52/hap2_vs_grch38_locus.paf'),
        queryAssembly: pangenomeAssembly,
        targetAssembly: pangenomeReference,
      },
    },
  ],
  views: [
    {
      type: 'LinearSyntenyView',
      mark: { interpolate: 'bump' },
      tracks: [['rad52_hap2_vs_grch38']],
      views: [
        {
          assembly: pangenomeReference,
          loc: 'GRCh38_chr12_RAD52:1-62000[rev]',
          tracks: [
            {
              trackId: 'rad52_grch38_refseq',
              displaySnapshot: { height: 50 },
            },
          ],
        },
        {
          assembly: pangenomeAssembly,
          loc: 'HG02965_hap2_RAD52:1-85000[rev]',
          tracks: [
            {
              trackId: `apollo_track_${pangenomeAssembly}`,
              displaySnapshot: { heightPreConfig: 40 },
            },
            ...pangenomeAnnotations.map(([trackId]) => ({
              trackId,
              displaySnapshot: { height: trackId === 'rad52_cat' ? 72 : 34 },
            })),
            {
              trackId: 'rad52_stringtie',
              displaySnapshot: { height: 150 },
            },
            {
              trackId: 'rad52_kinnex',
              displaySnapshot: {
                height: 300,
                coverage: { height: 50 },
                junctions: {
                  placement: 'auto',
                  height: 50,
                  labels: { show: true },
                },
                pileup: {
                  show: true,
                  mark: { height: 3 },
                  mismatches: { show: false },
                },
                filter: [{ field: 'junction.reads', gte: 3 }],
              },
            },
          ],
        },
      ],
    },
  ],
}

// The tutorials need JBrowse 5 and the Apollo v2 plugin, which /paper_2026/
// does not serve yet
function buildTutorialUrl(params: Record<string, string>) {
  return buildUrl('https://jbrowse.org/demos/trich/apollo/index.html', {
    config: 'config_live.json',
    ...params,
  })
}

export const paperDemoUrls = {
  multiGenomeCuration: buildUrl('/paper_2026/', {
    session: `spec-${JSON.stringify(multiGenomeCurationSessionSpec)}`,
    apolloFeatures: multiGenomeCurationApolloFeatures,
  }),
  missingGene: buildTutorialUrl({
    session: `spec-${JSON.stringify(missingGeneSessionSpec)}`,
  }),
  deepEvidence: buildUrl('/paper_2026/', {
    assembly: 'Homo sapiens',
    loc: '1:53943568-53968567',
    tracks: deepEvidenceTracks.join(','),
    apolloFeatures: deepEvidenceApolloFeatures,
  }),
  // Single local genome: Onchocerca volvulus in standard and six-frame
  // displays, loaded from a shared session
  singleLocalGenome: buildUrl('/paper_2026/', {
    session: 'share-JosvRDO2S7',
    password: 'ViCZj',
    apolloFeatures: singleLocalGenomeApolloFeatures,
  }),
  geneModelCorrection: buildTutorialUrl({
    session: `spec-${JSON.stringify(geneModelCorrectionSessionSpec)}`,
  }),
  alternativeFirstExon: buildTutorialUrl({
    session: `spec-${JSON.stringify(alternativeFirstExonSessionSpec)}`,
    apolloFeatures: alternativeFirstExonApolloFeatures,
  }),
  gap43FirstExon: buildTutorialUrl({
    session: `spec-${JSON.stringify(gap43FirstExonSessionSpec)}`,
    apolloFeatures: gap43FirstExonApolloFeatures,
  }),
  exonBoundary: buildTutorialUrl({
    session: `spec-${JSON.stringify(exonBoundarySessionSpec)}`,
    apolloFeatures: exonBoundaryApolloFeatures,
  }),
  missingGenePeptides: buildTutorialUrl({
    session: `spec-${JSON.stringify(missingGenePeptidesSessionSpec)}`,
  }),
  truncatedGenePeptides: buildTutorialUrl({
    session: `spec-${JSON.stringify(truncatedGenePeptidesSessionSpec)}`,
  }),
  pangenomeDuplication: buildTutorialUrl({
    session: `spec-${JSON.stringify(pangenomeDuplicationSessionSpec)}`,
  }),
}

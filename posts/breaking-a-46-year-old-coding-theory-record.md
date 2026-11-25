---
title: Breaking a 46-year-old coding theory record
date: 2026-11-25
image: cover.png
authors: Pranay Gupta
byline: <a href="https://x.com/PranayGupt97167">Pranay Gupta</a><span class="aff"><a href="https://doi.org/10.5281/zenodo.24533121" rel="noopener">Paper &amp; DOI (Zenodo) ↗</a> · <a href="https://zenodo.org/records/24533121/files/paper.pdf" rel="noopener">PDF ↗</a> · <a href="https://aeb.win.tue.nl/codes/binary-1.html" rel="noopener">Brouwer's Table ↗</a></span>
description: How many 27-bit messages can you pack so every pair differs in at least 10 bits? The record was 512 since 1980. We found 576 — verify all 165,600 pairs live in your browser.
---
<div class="wx-tldr" markdown="1">

**TL;DR** Imagine sending **27-bit messages** over a noisy radio where up to **4 bits can randomly flip**. You want as many valid messages as possible, with every pair **at least 10 bits apart**.

Since **1980**, the world record on [Andries Brouwer's table](https://aeb.win.tue.nl/codes/binary-1.html) was **512**. We found **576** (**+64 more messages**) using a tiny recipe: **6 binary rows and 9 numbers**.

**Click Verify below** to check all **165,600 pairs** live in your browser (~15 ms). Archived on [Zenodo (10.5281/zenodo.24533121)](https://doi.org/10.5281/zenodo.24533121).

</div>

{{ panels }}

## 01 · The puzzle

Pick a codebook of **27-bit strings** (`0`s and `1`s) so that **any two strings differ in at least 10 spots** — like packing tennis balls inside a 27-dimensional box so none overlap.

Since 1980, the best known codebook held **512** strings using a rigid, crystal-like ("linear") grid. Mathematicians already proved **no linear grid can ever pass 512** — to beat it, you have to break the symmetry.

## 02 · The trick: make distance 8 impossible

Almost every collision happens at **distance 8** — there are 2.2 million ways two strings can be 8 bits apart. Instead of dodging them one by one, we rig the bit counts **mod 4** so distance 8 can never occur:

{{ parity-math }}

{{ distance-chart }}

## 03 · Play with all 576 messages

Each vertical strip is one 27-bit message (the base group in blue, its 8 shifted copies in orange). **Tap any two strips** to compare them bit by bit — they will always differ in **10 or more** spots.

{{ codebook-explorer }}

## 04 · Six neighboring records we also tested

We ran the same search on **6 neighboring slots** in Brouwer's table. We **tied the world record on 5 of them**, and saw why they held firm: the remaining empty spots are already crowded out from every angle.

{{ sweep-chart }}

## 05 · Check it yourself in 15 lines of Python

The entire 576-word codebook fits in 6 rows and 9 numbers. Run this anywhere with Python 3 (zero installs), or grab the full archive on [Zenodo](https://doi.org/10.5281/zenodo.24533121).

{{ recipe }}

<details>
<summary>For mathematicians: exact notation, spectrum &amp; rigidity details</summary>

- **Theorem:** A₂(26, 9) = A₂(27, 10) ≥ 576 (previous lower bound 512, P. Piret 1980; SDP upper bound 1,585, Gijswijt–Mittelmann–Schrijver 2012).
- **Construction:** Disjoint union of 9 cosets of an optimal doubly-even linear [27, 6, 12] code S (weight distribution `{0:1, 12:37, 16:25, 20:1}`), comprising S and 8 singly-even cosets inside (E₂₇ ∩ S⊥)/S with pairwise inner-product matrix J₈ − I₈ (mod 2).
- **Exact spectra (27-bit):** weights `{0:1, 10:142, 12:37, 14:292, 16:25, 18:78, 20:1}`; pairwise distances `{10:41088, 12:10656, 14:83840, 16:7200, 18:22400, 20:288, 22:128}`. All 27 coordinates are balanced (288/288) and every single-coordinate puncturing has d_min = 9.
- **Rigidity & phase transition:** Full-2²⁶ enumeration shows 0 exterior vectors at distance ≥ 9, 0 single-collision vectors, and exact 1-/2-coset cavity rigidity. Across 54 doubly-even [27, 6, 12] cores, 9×64 = 576 occurs exclusively for cores with weight spectrum `{0:1, 12:37, 16:25, 20:1}`.
- **Canonical SHA-256 (sorted 26-bit decimal codewords):** `4b194e3bfdd689d78f5eb945054afa162aa2d4e1a30c6a0e43381d1f8d114c2f`.

</details>

## Citation

```bibtex
@misc{gupta2026a2710,
  author       = {Pranay Gupta},
  title        = {{An Improved Lower Bound $A_2(26, 9) = A_2(27, 10) \ge 576$ via Singly-Even Cosets of a Doubly-Even $[27, 6, 12]$ Code}},
  year         = {2026},
  month        = {November},
  publisher    = {Zenodo},
  version      = {1.0.0},
  doi          = {10.5281/zenodo.24533121},
  url          = {https://doi.org/10.5281/zenodo.24533121}
}
```

{{ script }}

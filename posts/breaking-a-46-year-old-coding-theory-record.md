---
title: Breaking a 46-year-old record in coding theory
date: 2026-11-25
image: cover.png
authors: Pranay Gupta
byline: <a href="https://x.com/PranayGupt97167">Pranay Gupta</a><span class="aff"><a href="https://doi.org/10.5281/zenodo.24533121" rel="noopener">Zenodo DOI: 10.5281/zenodo.24533121 ↗</a> · <a href="https://zenodo.org/records/24533121/files/paper.pdf" rel="noopener">Preprint PDF ↗</a> · <a href="https://aeb.win.tue.nl/codes/binary-1.html" rel="noopener">Brouwer's Table ↗</a></span>
description: An explicit nonlinear (27, 576, 10) binary code proving A₂(26, 9) = A₂(27, 10) ≥ 576 (+64 codewords past Piret's 1980 linear ceiling). Verify all 165,600 pairs live in your browser.
---
<div class="wx-tldr" markdown="1">

**TL;DR** For **46 years**, the largest known binary error-correcting code of length 27 and minimum Hamming distance 10 had **512 codewords** (P. Piret, 1980) — the exact ceiling for any linear code.

We constructed an explicit **576-word nonlinear code** (**+64 codewords, +12.5%**), proving **A₂(26, 9) = A₂(27, 10) ≥ 576**. The whole construction fits in **6 binary generator rows and 9 integers**: one doubly-even [27, 6, 12] core plus 8 singly-even cosets whose pairwise inner-product matrix is J₈ − I₈.

You don't have to take my word for it — **click Verify below** to reconstruct all 576 codewords and check all **165,600 pairs** live in your browser in ~15 ms. Archived on [Zenodo (10.5281/zenodo.24533121)](https://doi.org/10.5281/zenodo.24533121) and submitted to [Andries Brouwer's table](https://aeb.win.tue.nl/codes/binary-1.html).

</div>

{{ panels }}

## 01 · The 46-year ceiling

Pick a set of 27-bit binary strings so that **any two strings differ in at least 10 bit positions**. How many strings can you pack inside {0, 1}²⁷? Mathematicians call that number **A₂(27, 10)** (equivalently A₂(26, 9), by dropping the overall even-parity bit).

Since 1980, the entry in [Andries Brouwer's canonical table](https://aeb.win.tue.nl/codes/binary-1.html) has been stuck at **512–1585**:

- **Lower bound `512`:** P. Piret's linear [27, 9, 10] code (shortened from [28, 10, 10]).
- **Linear ceiling `512`:** [Grassl's tables](https://www.codetables.de/) prove no binary linear [27, 10, 10] code exists. To beat 512, you **must** leave linear vector spaces behind.
- **SDP upper bound `1,585`:** Gijswijt, Mittelmann, and Schrijver (2012) — a 3.1× gap sitting untouched for decades.

Even the recent October 2026 wave of improvements — Ota–Osa–Harada (`arXiv:2610.11609`), Milshtein (`arXiv:2610.23626`), and Chen–Zhu–Long (`10.5281/zenodo.23599650`) — improved neighboring entries like (24, 10) and (25, 10) while leaving (27, 10) at 512.

## 02 · The trick: kill weight 8 for free

If you pack even-weight 27-bit strings at minimum distance 10, the single hardest collision to avoid is **Hamming distance 8** — there are C(27, 8) = 2,220,075 vectors of weight 8 around every codeword.

Instead of fighting weight 8 directly, you can eliminate it **algebraically** by working modulo 4:

{{ parity-math }}

1. Start with a **doubly-even** linear [27, 6, 12] stabilizer **S** — only 64 words, all with weight divisible by 4 (`{0:1, 12:37, 16:25, 20:1}`). Because S is doubly-even, S ⊆ S⊥.
2. Look inside the self-orthogonal quotient (E₂₇ ∩ S⊥) / S for **singly-even** cosets (wt(t) ≡ 2 mod 4). Because t ∈ S⊥, every vector t ⊕ s satisfies wt(t ⊕ s) ≡ 2 (mod 4) — **automatically skipping weights 4 and 8**.
3. Pick 8 singly-even coset leaders t₁, …, t₈ whose pairwise binary inner product is ⟨tᵢ, tⱼ⟩ = 1 (mod 2) for all i ≠ j (matrix J₈ − I₈). Then every cross-coset difference also has weight 2 + 2 − 2(1) ≡ 2 (mod 4) — **again automatically avoiding weight 8**.

Find an 8-clique of mutually valid singly-even cosets inside the Cayley graph on (E₂₇ ∩ S⊥) / S, add back the core S itself, and 1 + 8 = 9 cosets of size 64 snap together into **576 codewords** with zero pairs at distance 8.

{{ distance-chart }}

## 03 · Explore all 576 codewords

Every column below is one 27-bit codeword, grouped by its coset (**S** in blue, singly-even cosets **t₁–t₈** in terracotta). **Click any two codewords** (or use the presets) to inspect their exact bitwise XOR and see why no two words ever get closer than 10 bits.

{{ codebook-explorer }}

## 04 · Rigidity & why the six neighbors held firm

Once `576` fell, we ran a full-2²⁶ rigidity audit on the champion and swept the same doubly-even coset, supercode-quotient, ℤ₄-Gray, ℤ₄-Preparata, affine-orbit, and cavity-walk machinery across **six neighboring open cells** in Brouwer's table (over 1,800 zero-truncation graphs and 180+ full-universe cavity walks).

- **Exact rigidity of `576`:** Across all 2²⁶ = 67,108,864 binary vectors, **zero** exterior words sit at distance ≥ 9 from the code, **zero** collide with only a single codeword, and removing any 1 or 2 cosets leaves a compatible pool of size *exactly* 64 or 128 — zero slack for a greedy swap.
- **Sharp core phase transition:** Across 54 doubly-even [27, 6, 12] cores, reaching 9 × 64 = 576 occurs *exclusively* for cores with the balanced weight spectrum `{0:1, 12:37, 16:25, 20:1}`.
- **Six neighboring cells:** We independently tied SOTA on 5 of 6 cells (including brand-new nonlinear ties at A₂(28, 10) = 1,024 and A₂(28, 12) = 192) and hit hard covering walls on the spacing-8 lattices — on Karlin [26, 12, 8] and [27, 13, 8], exact full-space enumeration proves every single non-codeword is already covered **at least 7 times** at distance ≤ 7.

{{ sweep-chart }}

## 05 · Verify it yourself in 15 lines of Python

The entire (27, 576, 10) code is completely specified by 6 generator rows and 9 integers. Paste this into any Python 3 terminal (zero dependencies), or download the full archival bundle from [Zenodo (10.5281/zenodo.24533121)](https://doi.org/10.5281/zenodo.24533121).

{{ recipe }}

## Citation

Please cite this work as:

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

---

{{ script }}

Permanent archival package (preprint PDF, LaTeX source, explicit 26-bit & 27-bit code files, algebraic certificate, SHA-256 checksums, and standalone exact integer verifier): [doi.org/10.5281/zenodo.24533121](https://doi.org/10.5281/zenodo.24533121). Canonical code SHA-256: `4b194e3bfdd689d78f5eb945054afa162aa2d4e1a30c6a0e43381d1f8d114c2f`.

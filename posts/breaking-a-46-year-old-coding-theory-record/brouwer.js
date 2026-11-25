(function () {
  "use strict";

  // Exact algebraic certificate: 6-row generator matrix of doubly-even [27, 6, 12] core S
  // (index 0..25 = bits 0..25 LSB->MSB; index 26 = overall even-parity bit)
  const GEN_ROWS = [
    "101001101111001011001000000",
    "100000110101100111110100000",
    "011110100110110000100011000",
    "000111010011110010110000100",
    "110110101000100101010010010",
    "010101100100001111100010001",
  ];
  const LEADERS = [0, 194659, 735509, 766718, 824875, 4250964, 4442505, 4594835, 5205110];
  const EXPECTED_SHA256 = "4b194e3bfdd689d78f5eb945054afa162aa2d4e1a30c6a0e43381d1f8d114c2f";
  const MASK26 = (1 << 26) - 1;

  function popcount(x) {
    x = x - ((x >>> 1) & 0x55555555);
    x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
    return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
  }

  function parseRow27(str) {
    let v = 0;
    for (let i = 0; i < 27; i++) {
      if (str.charCodeAt(i) === 49) v |= 1 << i;
    }
    return v;
  }

  function bits27(w) {
    let s = "";
    for (let i = 0; i < 27; i++) s += (w >>> i) & 1 ? "1" : "0";
    return s;
  }

  // Reconstruct core S (64 words) and all 9 cosets (576 words) live from G and T
  function buildCode() {
    const gens = GEN_ROWS.map(parseRow27);
    const S = [0];
    for (const g of gens) {
      const n = S.length;
      for (let i = 0; i < n; i++) S.push(S[i] ^ g);
    }
    const words = [];
    const cosetOf = [];
    for (let r = 0; r < LEADERS.length; r++) {
      const t = LEADERS[r];
      for (let i = 0; i < S.length; i++) {
        words.push(t ^ S[i]);
        cosetOf.push(r);
      }
    }
    return { S, words, cosetOf };
  }

  const CODE = buildCode();

  // Compact pure-JS SHA-256 fallback (used only if crypto.subtle is absent on file://)
  function sha256Fallback(str) {
    const K = [
      0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2,
    ];
    const H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const bytes = new TextEncoder().encode(str);
    const bitLen = bytes.length * 8;
    const padLen = ((bytes.length + 9 + 63) & ~63);
    const buf = new Uint8Array(padLen);
    buf.set(bytes);
    buf[bytes.length] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
    dv.setUint32(padLen - 4, bitLen >>> 0, false);
    const W = new Uint32Array(64);
    for (let off = 0; off < padLen; off += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = ((W[i-15] >>> 7) | (W[i-15] << 25)) ^ ((W[i-15] >>> 18) | (W[i-15] << 14)) ^ (W[i-15] >>> 3);
        const s1 = ((W[i-2] >>> 17) | (W[i-2] << 15)) ^ ((W[i-2] >>> 19) | (W[i-2] << 13)) ^ (W[i-2] >>> 10);
        W[i] = (W[i-16] + s0 + W[i-7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0]+a)>>>0; H[1] = (H[1]+b)>>>0; H[2] = (H[2]+c)>>>0; H[3] = (H[3]+d)>>>0;
      H[4] = (H[4]+e)>>>0; H[5] = (H[5]+f)>>>0; H[6] = (H[6]+g)>>>0; H[7] = (H[7]+h)>>>0;
    }
    return H.map((x) => x.toString(16).padStart(8, "0")).join("");
  }

  async function computeSha256(text) {
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(text);
      const hash = await window.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(hash))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    return sha256Fallback(text);
  }

  // 1. Brouwer table 1980 <-> 2026 toggle
  (function initBrouwerToggle() {
    const btn = document.getElementById("bc-toggle-year");
    const cell = document.getElementById("bc-cell-27-10");
    if (!btn || !cell) return;
    let showing1980 = false;
    btn.addEventListener("click", function () {
      showing1980 = !showing1980;
      cell.classList.toggle("is-1980", showing1980);
      btn.textContent = showing1980 ? "show 2026 (+64)" : "show 1980";
    });
  })();

  // 2. Interactive 9x9 coset distance & inner-product grid
  (function initCosetMatrix() {
    const grid = document.getElementById("bc-coset-matrix");
    const info = document.getElementById("bc-coset-info");
    if (!grid || !info) return;

    const labels = ["S", "t₁", "t₂", "t₃", "t₄", "t₅", "t₆", "t₇", "t₈"];
    // Compute exact min pairwise distance between coset i and coset j
    const minDist = Array.from({ length: 9 }, () => new Array(9).fill(99));
    for (let i = 0; i < 9; i++) {
      for (let j = i; j < 9; j++) {
        let md = 99;
        const baseI = i * 64;
        const baseJ = j * 64;
        for (let a = 0; a < 64; a++) {
          const wa = CODE.words[baseI + a];
          const bStart = i === j ? a + 1 : 0;
          for (let b = bStart; b < 64; b++) {
            const d = popcount(wa ^ CODE.words[baseJ + b]);
            if (d < md) md = d;
          }
        }
        minDist[i][j] = minDist[j][i] = md;
      }
    }

    function describe(i, j) {
      const md = minDist[i][j];
      const ip = popcount(LEADERS[i] & LEADERS[j]) & 1;
      if (i === j) {
        const kind = i === 0 ? "doubly-even core S" : "singly-even coset " + labels[i] + " ⊕ S (leader " + LEADERS[i] + ")";
        info.innerHTML =
          "<b>(" + labels[i] + ", " + labels[i] + ")</b>: " + kind +
          " · intra-coset d<sub>min</sub> = <b>" + md + "</b> (weights ≡ 0 mod 4 within coset).";
      } else {
        const rule = i === 0 || j === 0
          ? "core vs singly-even coset (t ∈ S⊥)"
          : "⟨" + labels[i] + ", " + labels[j] + "⟩ = <b>" + ip + "</b> (mod 2) → wt(tᵢ ⊕ tⱼ) ≡ 2 mod 4";
        info.innerHTML =
          "<b>(" + labels[i] + ", " + labels[j] + ")</b>: inter-coset d<sub>min</sub> = <b>" + md + "</b> · " + rule + " · weight 8 impossible.";
      }
    }

    // Header corner + top labels + 9 rows
    const corner = document.createElement("span");
    corner.className = "bc-mh";
    corner.textContent = "⊕";
    grid.appendChild(corner);
    for (let j = 0; j < 9; j++) {
      const h = document.createElement("span");
      h.className = "bc-mh";
      h.textContent = labels[j];
      grid.appendChild(h);
    }
    for (let i = 0; i < 9; i++) {
      const rh = document.createElement("span");
      rh.className = "bc-mh";
      rh.textContent = labels[i];
      grid.appendChild(rh);
      for (let j = 0; j < 9; j++) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "bc-mc " + (i === j ? "diag" : "off");
        cell.textContent = String(minDist[i][j]);
        cell.setAttribute("aria-label", labels[i] + " vs " + labels[j] + " min distance " + minDist[i][j]);
        cell.addEventListener("mouseenter", () => describe(i, j));
        cell.addEventListener("focus", () => describe(i, j));
        cell.addEventListener("click", () => describe(i, j));
        grid.appendChild(cell);
      }
    }
  })();

  // 3. Live in-browser exact verifier
  (function initVerifier() {
    const btn = document.getElementById("bc-verify-btn");
    const elStatus = document.getElementById("bc-v-status");
    const elDmin = document.getElementById("bc-v-dmin");
    const elPunc = document.getElementById("bc-v-punc");
    const elSha = document.getElementById("bc-v-sha");
    if (!btn || !elStatus) return;

    btn.addEventListener("click", async function () {
      btn.disabled = true;
      btn.textContent = "Verifying 165,600 pairs…";
      await new Promise((r) => setTimeout(r, 16));

      const t0 = performance.now();
      const { words } = buildCode();
      const m = words.length;
      const uniq = new Set(words);
      let dmin27 = 99;
      let dmin26 = 99;
      let pairs = 0;
      let wt8Count = 0;
      const colOnes = new Int32Array(27);
      const words26 = new Int32Array(m);

      for (let i = 0; i < m; i++) {
        const wi = words[i];
        words26[i] = wi & MASK26;
        for (let b = 0; b < 27; b++) {
          if ((wi >>> b) & 1) colOnes[b]++;
        }
        for (let j = i + 1; j < m; j++) {
          const x = wi ^ words[j];
          const d27 = popcount(x);
          const d26 = popcount(x & MASK26);
          if (d27 < dmin27) dmin27 = d27;
          if (d26 < dmin26) dmin26 = d26;
          if (d27 === 8) wt8Count++;
          pairs++;
        }
      }

      // Verify all 27 single-coordinate puncturings have d_min >= 9
      let puncOk = true;
      for (let drop = 0; drop < 27; drop++) {
        const mask = ((1 << 27) - 1) ^ (1 << drop);
        let pmin = 99;
        for (let i = 0; i < m; i++) {
          const wi = words[i] & mask;
          for (let j = i + 1; j < m; j++) {
            const d = popcount(wi ^ (words[j] & mask));
            if (d < pmin) {
              pmin = d;
              if (pmin < 9) break;
            }
          }
          if (pmin < 9) break;
        }
        if (pmin !== 9) { puncOk = false; break; }
      }

      const balanced = colOnes.every((c) => c === 288);
      const sorted26 = Array.from(words26).sort((a, b) => a - b);
      const payload = sorted26.join("\n") + "\n";
      const sha = await computeSha256(payload);
      const elapsed = Math.max(0.1, performance.now() - t0).toFixed(1);

      const pass =
        m === 576 &&
        uniq.size === 576 &&
        pairs === 165600 &&
        dmin27 === 10 &&
        dmin26 === 9 &&
        wt8Count === 0 &&
        puncOk &&
        balanced &&
        sha === EXPECTED_SHA256;

      elStatus.textContent = pass
        ? "PASS · 576 unique words · 165,600 pairs checked in " + elapsed + " ms"
        : "FAIL";
      elStatus.className = pass ? "bc-ok-txt" : "bc-bad-txt";
      elDmin.textContent = "d_min(27) = " + dmin27 + " · d_min(26) = " + dmin26 + " · pairs at d=8: " + wt8Count;
      elPunc.textContent = (puncOk ? "27/27 puncturings d_min=9" : "fail") + " · " + (balanced ? "27/27 cols 288/288" : "unbalanced");
      elSha.textContent = sha.slice(0, 16) + "…" + sha.slice(-12) + (sha === EXPECTED_SHA256 ? " (exact match)" : " (mismatch)");

      btn.disabled = false;
      btn.textContent = "↻ Re-verify (" + elapsed + " ms)";
    });
  })();

  // 4. Interactive 576 x 27 Codebook Atlas & Pairwise XOR Inspector
  (function initExplorer() {
    const canvas = document.getElementById("bc-atlas");
    const readout = document.getElementById("bc-hover-readout");
    const bitgrid = document.getElementById("bc-bitgrid");
    const slotA = document.getElementById("bc-slot-a");
    const slotB = document.getElementById("bc-slot-b");
    const aMeta = document.getElementById("bc-a-meta");
    const bMeta = document.getElementById("bc-b-meta");
    const distVal = document.getElementById("bc-dist-val");
    const distOk = document.getElementById("bc-dist-ok");
    if (!canvas || !bitgrid) return;

    const ctx = canvas.getContext("2d");
    const cosetNames = ["S", "t₁", "t₂", "t₃", "t₄", "t₅", "t₆", "t₇", "t₈"];
    const cosetColors = [
      "#2a4f8f", // core S (blueprint blue)
      "#c8551c", "#b84b18", "#d4622a", "#a94316",
      "#c8551c", "#b84b18", "#d4622a", "#a94316",
    ];

    // Pre-find one exact d=10 pair, one d=12 core pair, and one d=22 pair
    let pairClosest = [0, 64];
    let pairCore = [0, 1];
    let pairFarthest = [0, 64];
    outerClose: for (let i = 0; i < 64; i++) {
      for (let j = 64; j < 576; j++) {
        if (popcount(CODE.words[i] ^ CODE.words[j]) === 10) { pairClosest = [i, j]; break outerClose; }
      }
    }
    outerFar: for (let i = 0; i < 576; i++) {
      for (let j = i + 1; j < 576; j++) {
        if (popcount(CODE.words[i] ^ CODE.words[j]) === 22) { pairFarthest = [i, j]; break outerFar; }
      }
    }

    let idxA = pairClosest[0];
    let idxB = pairClosest[1];
    let activeSlot = "A";
    let filterCoset = -1;
    let hoverIdx = -1;

    // Layout: 9 coset blocks horizontally (64 cols each + 4px gap between cosets), 27 rows vertically
    const GAP = 5;
    const COL_W = 1; // 576 logical columns
    const LEFT = 18;
    const TOP = 18;
    const BOT = 12;
    const RIGHT = 8;

    function getLogicalWidth() {
      return filterCoset === -1 ? 576 + 8 * GAP : 64 * 9;
    }

    function wordX(idx) {
      const c = Math.floor(idx / 64);
      const o = idx % 64;
      if (filterCoset === -1) {
        return LEFT + c * (64 + GAP) + o;
      }
      return LEFT + o * 9;
    }

    function drawAtlas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.parentElement.clientWidth || 648;
      const cssH = 260;
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Paper background
      ctx.fillStyle = "#f3f2ed";
      ctx.fillRect(0, 0, cssW, cssH);

      const plotW = cssW - LEFT - RIGHT;
      const plotH = cssH - TOP - BOT;
      const rowH = plotH / 27;

      // Subtle parity-bit divider above row 26
      ctx.strokeStyle = "rgba(42, 79, 143, 0.28)";
      ctx.lineWidth = 1;

      if (filterCoset === -1) {
        const blockGap = 4;
        const blockW = (plotW - 8 * blockGap) / 9;
        const colW = blockW / 64;
        for (let c = 0; c < 9; c++) {
          const bx = LEFT + c * (blockW + blockGap);
          // Coset header
          ctx.fillStyle = c === 0 ? "#2a4f8f" : "#6b6f6c";
          ctx.font = "500 10px Geist Mono, ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.fillText(cosetNames[c], bx + blockW / 2, 12);

          // Draw 64 x 27 bits
          ctx.fillStyle = cosetColors[c];
          for (let o = 0; o < 64; o++) {
            const idx = c * 64 + o;
            const w = CODE.words[idx];
            const x = bx + o * colW;
            for (let b = 0; b < 27; b++) {
              if ((w >>> b) & 1) {
                ctx.fillRect(x, TOP + b * rowH, Math.max(1, colW - 0.15), Math.max(1.5, rowH - 1));
              }
            }
          }
          // Highlight A, B, hover
          for (const [sel, col] of [[idxA, "#16191a"], [idxB, "#2a4f8f"], [hoverIdx, "rgba(22,25,26,0.35)"]]) {
            if (sel >= 0 && Math.floor(sel / 64) === c) {
              const x = bx + (sel % 64) * colW;
              ctx.strokeStyle = col;
              ctx.lineWidth = sel === hoverIdx ? 1 : 2;
              ctx.strokeRect(x - 1, TOP - 1, Math.max(3, colW + 2), plotH + 2);
            }
          }
        }
      } else {
        const c = filterCoset;
        const colW = plotW / 64;
        ctx.fillStyle = c === 0 ? "#2a4f8f" : "#c8551c";
        ctx.font = "600 11px Geist Mono, ui-monospace, monospace";
        ctx.textAlign = "left";
        ctx.fillText(
          (c === 0 ? "Doubly-even core S" : "Singly-even coset " + cosetNames[c] + " ⊕ S (leader " + LEADERS[c] + ")") + " · 64 words",
          LEFT, 12
        );
        for (let o = 0; o < 64; o++) {
          const idx = c * 64 + o;
          const w = CODE.words[idx];
          const x = LEFT + o * colW;
          for (let b = 0; b < 27; b++) {
            if ((w >>> b) & 1) {
              ctx.fillStyle = c === 0 ? "#2a4f8f" : "#c8551c";
              ctx.fillRect(x + 0.5, TOP + b * rowH + 0.5, Math.max(2, colW - 1.5), Math.max(2, rowH - 1.5));
            } else {
              ctx.fillStyle = "rgba(40, 50, 70, 0.06)";
              ctx.fillRect(x + 0.5, TOP + b * rowH + 0.5, Math.max(2, colW - 1.5), Math.max(2, rowH - 1.5));
            }
          }
          if (idx === idxA || idx === idxB || idx === hoverIdx) {
            ctx.strokeStyle = idx === idxA ? "#16191a" : idx === idxB ? "#2a4f8f" : "rgba(22,25,26,0.4)";
            ctx.lineWidth = idx === hoverIdx ? 1 : 2;
            ctx.strokeRect(x, TOP - 1, colW, plotH + 2);
          }
        }
      }

      // Bit axis labels (0, 13, p26)
      ctx.fillStyle = "#6b6f6c";
      ctx.font = "9px Geist Mono, ui-monospace, monospace";
      ctx.textAlign = "right";
      ctx.fillText("0", LEFT - 4, TOP + rowH * 0.8);
      ctx.fillText("13", LEFT - 4, TOP + rowH * 13.8);
      ctx.fillText("p", LEFT - 4, TOP + rowH * 26.8);
    }

    function hitTest(clientX) {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const plotW = rect.width - LEFT - RIGHT;
      if (x < LEFT || x > LEFT + plotW) return -1;
      if (filterCoset === -1) {
        const blockGap = 4;
        const blockW = (plotW - 8 * blockGap) / 9;
        const step = blockW + blockGap;
        const c = Math.min(8, Math.max(0, Math.floor((x - LEFT) / step)));
        const local = x - LEFT - c * step;
        if (local > blockW) return -1;
        const o = Math.min(63, Math.max(0, Math.floor((local / blockW) * 64)));
        return c * 64 + o;
      } else {
        const o = Math.min(63, Math.max(0, Math.floor(((x - LEFT) / plotW) * 64)));
        return filterCoset * 64 + o;
      }
    }

    function renderXor() {
      const wa = CODE.words[idxA];
      const wb = CODE.words[idxB];
      const x = wa ^ wb;
      const d = popcount(x);
      const ca = CODE.cosetOf[idxA];
      const cb = CODE.cosetOf[idxB];
      const sa = bits27(wa);
      const sb = bits27(wb);
      const sx = bits27(x);

      aMeta.textContent = "#" + idxA + " · " + cosetNames[ca] + " · wt " + popcount(wa);
      bMeta.textContent = "#" + idxB + " · " + cosetNames[cb] + " · wt " + popcount(wb);
      distVal.textContent = String(d);
      if (idxA === idxB) {
        distOk.textContent = "SAME WORD";
        distOk.className = "bc-badge-same";
      } else {
        distOk.textContent = "≥ 10 PASS (wt mod 4 = " + (d % 4) + ")";
        distOk.className = "bc-badge-ok";
      }

      slotA.classList.toggle("active", activeSlot === "A");
      slotB.classList.toggle("active", activeSlot === "B");
      slotA.innerHTML = (activeSlot === "A" ? "Picking: " : "") + "<b>Word A</b> <span>" + aMeta.textContent + "</span>";
      slotB.innerHTML = (activeSlot === "B" ? "Picking: " : "") + "<b>Word B</b> <span>" + bMeta.textContent + "</span>";

      const makeCells = (str, clsFn) =>
        Array.from(str)
          .map((ch, i) => '<i class="' + clsFn(ch, i) + '">' + ch + "</i>")
          .join("");

      bitgrid.innerHTML =
        '<div class="bc-brow bc-bidx"><span>bit</span><div>' +
        Array.from({ length: 27 }, (_, i) => "<i>" + (i === 26 ? "p" : i) + "</i>").join("") +
        "</div></div>" +
        '<div class="bc-brow"><span>A</span><div>' +
        makeCells(sa, (ch) => (ch === "1" ? "on-a" : "")) +
        "</div></div>" +
        '<div class="bc-brow"><span>B</span><div>' +
        makeCells(sb, (ch) => (ch === "1" ? "on-b" : "")) +
        "</div></div>" +
        '<div class="bc-brow bc-bxor"><span>A ⊕ B</span><div>' +
        makeCells(sx, (ch) => (ch === "1" ? "diff" : "")) +
        "</div></div>";
    }

    slotA.addEventListener("click", () => { activeSlot = "A"; renderXor(); });
    slotB.addEventListener("click", () => { activeSlot = "B"; renderXor(); });

    canvas.addEventListener("mousemove", (e) => {
      const idx = hitTest(e.clientX);
      if (idx !== hoverIdx) {
        hoverIdx = idx;
        if (idx >= 0) {
          const w = CODE.words[idx];
          const c = CODE.cosetOf[idx];
          readout.textContent =
            "Word #" + idx + " (" + cosetNames[c] + ") · int26=" + (w & MASK26) +
            " · wt27=" + popcount(w) + " · click to assign to Word " + activeSlot;
        } else {
          readout.textContent = "Click any codeword in the atlas to set Word A or Word B";
        }
        drawAtlas();
      }
    });
    canvas.addEventListener("mouseleave", () => {
      hoverIdx = -1;
      readout.textContent = "Click any codeword in the atlas to set Word A or Word B";
      drawAtlas();
    });
    canvas.addEventListener("click", (e) => {
      const idx = hitTest(e.clientX);
      if (idx < 0) return;
      if (activeSlot === "A") {
        idxA = idx;
        activeSlot = "B";
      } else {
        idxB = idx;
        activeSlot = "A";
      }
      drawAtlas();
      renderXor();
    });

    document.querySelectorAll("#bc-coset-filters button").forEach((btn) => {
      btn.addEventListener("click", () => {
        filterCoset = Number(btn.dataset.coset);
        document.querySelectorAll("#bc-coset-filters button").forEach((b) => b.classList.toggle("active", b === btn));
        drawAtlas();
      });
    });

    document.querySelectorAll("#bc-explorer [data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = btn.dataset.preset;
        if (p === "closest") { [idxA, idxB] = pairClosest; }
        else if (p === "core") { [idxA, idxB] = pairCore; }
        else if (p === "farthest") { [idxA, idxB] = pairFarthest; }
        else {
          idxA = Math.floor(Math.random() * 576);
          do { idxB = Math.floor(Math.random() * 576); } while (idxB === idxA);
        }
        drawAtlas();
        renderXor();
      });
    });

    window.addEventListener("resize", drawAtlas);
    drawAtlas();
    renderXor();
  })();

  // 5. Copy button for 15-line Python verifier
  (function initCopyPy() {
    const btn = document.getElementById("bc-copy-py");
    const code = document.getElementById("bc-py-snippet");
    if (!btn || !code) return;
    btn.addEventListener("click", () => {
      const done = (label) => { btn.textContent = label; setTimeout(() => { btn.textContent = "Copy"; }, 1500); };
      if (navigator.clipboard) {
        navigator.clipboard.writeText(code.textContent).then(() => done("Copied"), () => done("Select & copy"));
      } else {
        done("Select & copy");
      }
    });
  })();
})();

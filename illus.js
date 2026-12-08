/* VISUAL SCIENCE のイラスト集（科学図鑑ふうの統一スタイル）
   すべて viewBox 0 0 120 120。輪郭はその色を暗くした線（2.6px）、面はフラット＋ハイライト1枚、足元に薄い影。
   ARt(name, tint?) で SVG 文字列を返す。tint を渡すと色を差し替えられるもの（細胞・菌など）がある。 */
(() => {
  // ---- 色ユーティリティ ----
  const hex = h => { h = h.replace("#", ""); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const toHex = a => "#" + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
  const dk = (c, t = .38) => mix(c, "#1b1530", t);
  const lt = (c, t = .55) => mix(c, "#ffffff", t);
  const SW = 2.6;
  const ln = c => `stroke="${dk(c)}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"`;
  const shadow = (cx = 60, cy = 106, rx = 34) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="5" fill="#1b1530" opacity=".07"/>`;
  const svg = (body, label) => `<svg class="vz-art" viewBox="0 0 120 120" role="img" aria-label="${label || ""}">${body}</svg>`;

  // ---- 部品 ----
  const rod = (x, y, r, c, len = 34, w = 15) =>
    `<g transform="translate(${x} ${y}) rotate(${r})">
      <path d="M${-len / 2 - 6} 0 q-6 -3 -10 1 M${-len / 2 - 6} 3 q-5 4 -9 9" fill="none" stroke="${dk(c)}" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="${-len / 2}" y="${-w / 2}" width="${len}" height="${w}" rx="${w / 2}" fill="${c}" ${ln(c)}/>
      <rect x="${-len / 2 + 5}" y="${-w / 2 + 3}" width="${len - 14}" height="3.2" rx="1.6" fill="${lt(c, .6)}"/>
      <path d="M${-len / 4} 1 q${len / 4} 5 ${len / 2} 0" fill="none" stroke="${dk(c, .2)}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>
    </g>`;
  const coccus = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${ln(c)}/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .28}" fill="${lt(c, .6)}"/>`;
  const cell = (x, y, r, c, nucleus = true) => `
    <circle cx="${x}" cy="${y}" r="${r}" fill="${lt(c, .45)}" ${ln(c)}/>
    <circle cx="${x}" cy="${y}" r="${r - 4}" fill="none" stroke="${lt(c, .2)}" stroke-width="1.2" opacity=".7"/>
    ${nucleus ? `<ellipse cx="${x + r * .08}" cy="${y + r * .05}" rx="${r * .38}" ry="${r * .33}" fill="${c}" ${ln(c)}/><circle cx="${x + r * .18}" cy="${y - r * .05}" r="${r * .1}" fill="${dk(c, .15)}"/>` : ""}`;
  const leaf = (x, y, r, c, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0 C8 -12 26 -12 34 0 C26 12 8 12 0 0z" fill="${c}" ${ln(c)}/><path d="M2 0 H30" stroke="${dk(c, .25)}" stroke-width="1.4" stroke-linecap="round"/></g>`;
  const drop = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -14 C6 -5 10 1 10 6 a10 10 0 0 1 -20 0 C-10 1 -6 -5 0 -14z" fill="${c}" ${ln(c)}/><ellipse cx="-3.5" cy="5" rx="2.4" ry="4" fill="#fff" opacity=".55"/></g>`;

  const A = {};

  /* ================= 生物・医学 ================= */
  A.bacteria = (c = "#3f9e7d") => svg(`${shadow()}
    ${rod(42, 44, -28, c)}${rod(80, 70, 18, c)}${rod(48, 84, 52, c, 28)}
    ${coccus(84, 36, 8, mix(c, "#2f8be0", .35))}${coccus(98, 44, 7, mix(c, "#2f8be0", .35))}${coccus(90, 50, 6.5, mix(c, "#2f8be0", .35))}`, "細菌");
  A.bacteriaRod = (c = "#3f9e7d") => svg(`${shadow()}${rod(44, 46, -24, c, 40, 17)}${rod(78, 76, 14, c, 40, 17)}${rod(84, 38, 64, c, 26, 14)}`, "桿菌");
  A.cocci = (c = "#4a8fd0") => svg(`${shadow()}${[[40, 50, 12], [62, 44, 13], [54, 66, 12], [78, 62, 11], [70, 84, 10], [88, 44, 9], [36, 74, 9]].map(([x, y, r]) => coccus(x, y, r, c)).join("")}`, "球菌");
  A.fungus = (c = "#d2a24c") => svg(`${shadow()}
    <ellipse cx="54" cy="64" rx="24" ry="20" fill="${c}" ${ln(c)}/><ellipse cx="46" cy="56" rx="7" ry="4" fill="${lt(c, .6)}"/>
    <circle cx="80" cy="44" r="11" fill="${c}" ${ln(c)}/><circle cx="77" cy="41" r="3" fill="${lt(c, .6)}"/>
    <path d="M70 52 l3 -3" ${ln(c)}/>
    <ellipse cx="86" cy="80" rx="12" ry="10" fill="${lt(c, .25)}" ${ln(c)}/>
    <circle cx="58" cy="68" r="6" fill="${dk(c, .1)}" opacity=".35"/>`, "真菌（カビ・酵母）");
  A.mold = (c = "#6c9b5a") => svg(`${shadow()}
    <path d="M20 96 C40 90 52 98 70 92 S100 92 104 96" fill="none" ${ln(c)}/>
    ${[[34, 92, 30, -8], [58, 94, 44, 6], [84, 93, 34, 14]].map(([x, y, h, b]) => `<path d="M${x} ${y} q${b} ${-h / 2} 0 ${-h}" fill="none" ${ln(c)}/><circle cx="${x}" cy="${y - h - 6}" r="9" fill="${c}" ${ln(c)}/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${x + 11 * Math.cos(a * Math.PI / 180)}" cy="${y - h - 6 + 11 * Math.sin(a * Math.PI / 180)}" r="3" fill="${lt(c, .3)}" ${ln(c)}/>`).join("")}`).join("")}`, "カビ");
  A.virus = (c = "#d1477a") => svg(`${shadow()}
    ${Array.from({ length: 12 }, (_, i) => { const a = i * 30 * Math.PI / 180, x1 = 60 + 28 * Math.cos(a), y1 = 56 + 28 * Math.sin(a), x2 = 60 + 40 * Math.cos(a), y2 = 56 + 40 * Math.sin(a); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ln(c)}/><circle cx="${x2}" cy="${y2}" r="5" fill="${lt(c, .2)}" ${ln(c)}/>`; }).join("")}
    <circle cx="60" cy="56" r="30" fill="${c}" ${ln(c)}/><circle cx="60" cy="56" r="17" fill="${dk(c, .15)}" opacity=".35"/>
    <path d="M50 52 q5 -6 10 0 t10 0" fill="none" stroke="${lt(c, .6)}" stroke-width="2.4" stroke-linecap="round"/><circle cx="48" cy="42" r="5" fill="${lt(c, .55)}"/>`, "ウイルス");
  A.cell = (c = "#8a6cc8") => svg(`${shadow()}${cell(60, 56, 42, c)}
    <ellipse cx="36" cy="72" rx="9" ry="5" fill="${lt(c, .15)}" ${ln(c)} transform="rotate(-25 36 72)"/><path d="M30 73 q3 -4 6 0 t6 0" fill="none" stroke="${dk(c)}" stroke-width="1.2"/>
    <ellipse cx="84" cy="80" rx="8" ry="4.5" fill="${lt(c, .15)}" ${ln(c)} transform="rotate(30 84 80)"/>
    <circle cx="40" cy="38" r="3" fill="${c}" opacity=".6"/><circle cx="86" cy="40" r="2.6" fill="${c}" opacity=".6"/>`, "ヒトの細胞");
  A.cancerCell = (c = "#9a62b8") => svg(`${shadow()}
    <path d="M60 12 C72 14 76 24 88 24 C100 26 104 40 100 50 C108 60 104 76 94 80 C92 94 78 100 66 96 C56 104 40 100 36 90 C22 88 14 74 20 62 C12 50 18 34 30 32 C32 20 48 10 60 12z" fill="${lt(c, .42)}" ${ln(c)}/>
    <ellipse cx="62" cy="56" rx="20" ry="17" fill="${c}" ${ln(c)}/><circle cx="68" cy="50" r="4" fill="${lt(c, .5)}"/>
    <circle cx="38" cy="50" r="3" fill="${c}" opacity=".6"/><circle cx="84" cy="74" r="3.4" fill="${c}" opacity=".6"/>`, "がん細胞");
  A.cancerCells = (c = "#9a62b8") => svg(`${shadow(60, 108, 44)}
    ${[[38, 40, .55], [84, 40, .5], [60, 74, .62], [26, 82, .42], [96, 84, .42]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s}) translate(-60 -56)"><path d="M60 12 C72 14 76 24 88 24 C100 26 104 40 100 50 C108 60 104 76 94 80 C92 94 78 100 66 96 C56 104 40 100 36 90 C22 88 14 74 20 62 C12 50 18 34 30 32 C32 20 48 10 60 12z" fill="${lt(c, .42)}" stroke="${dk(c)}" stroke-width="${SW / s}"/><ellipse cx="62" cy="56" rx="20" ry="17" fill="${c}" stroke="${dk(c)}" stroke-width="${SW / s}"/><circle cx="68" cy="50" r="5" fill="${lt(c, .5)}"/></g>`).join("")}`, "培養したがん細胞");
  A.apoptosis = (c = "#9a62b8") => svg(`${shadow()}
    <path d="M40 30 C52 18 74 22 82 34 C96 38 96 56 88 64 C94 78 80 92 66 86 C56 96 36 90 34 78 C20 74 18 56 28 50 C24 40 30 32 40 30z" fill="${lt(c, .45)}" ${ln(c)}/>
    <circle cx="52" cy="50" r="9" fill="${c}" ${ln(c)}/><circle cx="68" cy="62" r="7" fill="${c}" ${ln(c)}/><circle cx="50" cy="70" r="6" fill="${c}" ${ln(c)}/>
    <circle cx="98" cy="84" r="7" fill="${lt(c, .3)}" ${ln(c)}/><circle cx="20" cy="88" r="4.5" fill="${lt(c, .3)}" ${ln(c)}/><circle cx="96" cy="24" r="4" fill="${lt(c, .3)}" ${ln(c)}/>`, "アポトーシス（細胞が自ら死ぬ）");
  A.neuron = (c = "#4a6fd0") => svg(`${shadow()}
    <path d="M58 54 L22 22 M58 54 L14 58 M58 54 L30 94 M58 54 L104 92" fill="none" ${ln(c)}/>
    <path d="M22 22 l-8 -2 M22 22 l-2 -9 M14 58 l-8 -6 M14 58 l-6 8 M30 94 l-10 2 M30 94 l0 10" fill="none" ${ln(c)}/>
    <path d="M72 66 L104 92" stroke="${lt(c, .3)}" stroke-width="7" stroke-linecap="round"/>
    <path d="M104 92 l8 -2 M104 92 l4 8" fill="none" ${ln(c)}/>
    <circle cx="58" cy="54" r="16" fill="${c}" ${ln(c)}/><circle cx="58" cy="54" r="6" fill="${dk(c, .1)}"/><circle cx="53" cy="48" r="3" fill="${lt(c, .6)}"/>`, "神経細胞");
  A.immuneCell = (c = "#e0782f") => svg(`${shadow()}
    <circle cx="60" cy="56" r="36" fill="${lt(c, .5)}" ${ln(c)}/>
    ${Array.from({ length: 16 }, (_, i) => { const a = i * 22.5 * Math.PI / 180; return `<circle cx="${60 + 36 * Math.cos(a)}" cy="${56 + 36 * Math.sin(a)}" r="4" fill="${lt(c, .3)}" ${ln(c)}/>`; }).join("")}
    <path d="M44 50 q8 -14 20 -4 q12 8 4 18 q-10 10 -20 2 q-10 -8 -4 -16z" fill="${c}" ${ln(c)}/>`, "免疫細胞");
  A.rbc = (c = "#d1475a") => svg(`${shadow()}
    ${[[44, 48, -18], [76, 64, 14], [48, 82, 30]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="22" ry="15" fill="${c}" ${ln(c)}/><ellipse rx="11" ry="6" fill="${dk(c, .18)}" opacity=".55"/><ellipse cx="-8" cy="-7" rx="6" ry="2.4" fill="${lt(c, .6)}"/></g>`).join("")}`, "赤血球");
  A.dna = (c = "#2f8be0") => svg(`${shadow()}
    ${Array.from({ length: 9 }, (_, i) => { const y = 14 + i * 10, x1 = 60 + 22 * Math.sin(i * .78), x2 = 60 - 22 * Math.sin(i * .78); return `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${i % 2 ? "#e0782f" : "#d1477a"}" stroke-width="3.2" stroke-linecap="round"/>`; }).join("")}
    <path d="${Array.from({ length: 9 }, (_, i) => `${i ? "L" : "M"}${60 + 22 * Math.sin(i * .78)} ${14 + i * 10}`).join(" ")}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
    <path d="${Array.from({ length: 9 }, (_, i) => `${i ? "L" : "M"}${60 - 22 * Math.sin(i * .78)} ${14 + i * 10}`).join(" ")}" fill="none" stroke="${dk(c, .2)}" stroke-width="5" stroke-linecap="round"/>`, "遺伝子（DNA）");
  A.skin = (c = "#e2a07a") => svg(`
    <rect x="12" y="30" width="96" height="70" rx="10" fill="${lt(c, .35)}" ${ln(c)}/>
    <path d="M12 44 C30 38 40 48 60 42 S92 38 108 44 V40 a10 10 0 0 0 -10 -10 H22 a10 10 0 0 0 -10 10z" fill="${c}" ${ln(c)}/>
    <path d="M12 72 C36 68 80 76 108 70 V90 a10 10 0 0 1 -10 10 H22 a10 10 0 0 1 -10 -10z" fill="#f4d9a8" ${ln("#e0b870")}/>
    <path d="M40 42 V20" stroke="${dk(c, .5)}" stroke-width="2.4" stroke-linecap="round"/><path d="M40 60 q-4 -8 0 -18" fill="none" stroke="${dk(c, .5)}" stroke-width="2"/>
    <ellipse cx="40" cy="62" rx="5" ry="3.5" fill="${dk(c, .1)}"/>
    <path d="M78 56 q8 -4 16 2" fill="none" stroke="#d1475a" stroke-width="2.4" stroke-linecap="round"/><path d="M80 62 q8 -4 16 2" fill="none" stroke="#4a6fd0" stroke-width="2.4" stroke-linecap="round"/>`, "皮膚の断面");
  A.brain = (c = "#e48fae") => svg(`${shadow()}
    <path d="M60 22 C44 14 24 22 22 40 C10 46 12 66 22 72 C22 88 40 96 52 88 C56 94 66 94 70 88 C84 96 102 86 100 70 C110 62 108 44 98 40 C96 22 76 14 60 22z" fill="${c}" ${ln(c)}/>
    <path d="M60 22 V88 M34 38 q10 4 8 14 M30 62 q12 -2 16 8 M84 36 q-10 6 -6 16 M90 62 q-12 0 -16 10 M48 30 q4 8 -2 14 M74 28 q-4 8 2 14" fill="none" stroke="${dk(c, .25)}" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="38" cy="30" rx="8" ry="4" fill="${lt(c, .5)}" transform="rotate(-20 38 30)"/>`, "脳");
  A.lung = (c = "#e88a8a") => svg(`${shadow()}
    <path d="M60 14 V48 M60 48 q-10 4 -16 12 M60 48 q10 4 16 12" fill="none" stroke="${dk(c, .3)}" stroke-width="5" stroke-linecap="round"/>
    <path d="M52 32 C34 30 20 52 20 78 C20 96 34 100 46 92 C54 86 54 70 54 56z" fill="${c}" ${ln(c)}/>
    <path d="M68 32 C86 30 100 52 100 78 C100 96 86 100 74 92 C66 86 66 70 66 56z" fill="${c}" ${ln(c)}/>
    <path d="M44 60 l-10 10 M44 66 l-6 14 M76 60 l10 10 M76 66 l6 14" stroke="${dk(c, .2)}" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="32" cy="58" rx="4" ry="9" fill="${lt(c, .5)}" transform="rotate(20 32 58)"/>`, "肺");
  A.liver = (c = "#a8543e") => svg(`${shadow()}
    <path d="M14 46 C22 26 62 22 98 30 C110 34 108 48 98 56 C84 70 62 86 44 88 C26 88 8 70 14 46z" fill="${c}" ${ln(c)}/>
    <path d="M60 30 C62 50 58 70 48 86" fill="none" stroke="${dk(c, .2)}" stroke-width="2"/>
    <path d="M60 76 q6 10 2 16" fill="none" stroke="#3f9e7d" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="34" cy="44" rx="10" ry="4" fill="${lt(c, .45)}" transform="rotate(-14 34 44)"/>`, "肝臓");
  A.kidney = (c = "#b8563e") => svg(`${shadow()}
    <path d="M42 18 C22 18 14 42 16 62 C18 86 36 100 50 94 C60 90 60 78 54 70 C48 62 48 52 54 44 C62 32 58 18 42 18z" fill="${c}" ${ln(c)}/>
    <path d="M78 18 C98 18 106 42 104 62 C102 86 84 100 70 94 C60 90 60 78 66 70 C72 62 72 52 66 44 C58 32 62 18 78 18z" fill="${c}" ${ln(c)}/>
    <path d="M54 58 H66 M60 58 V100" stroke="#e0b870" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="30" cy="40" rx="5" ry="10" fill="${lt(c, .45)}" transform="rotate(15 30 40)"/>`, "腎臓");
  A.gut = (c = "#e0907a") => svg(`${shadow()}
    <path d="M30 22 H90 a10 10 0 0 1 10 10 V86 a10 10 0 0 1 -10 10 H30 a10 10 0 0 1 -10 -10 V32 a10 10 0 0 1 10 -10z" fill="none" stroke="${dk(c)}" stroke-width="16" stroke-linejoin="round"/>
    <path d="M30 22 H90 a10 10 0 0 1 10 10 V86 a10 10 0 0 1 -10 10 H30 a10 10 0 0 1 -10 -10 V32 a10 10 0 0 1 10 -10z" fill="none" stroke="${c}" stroke-width="11" stroke-linejoin="round"/>
    <path d="M42 40 q8 -6 16 0 t16 0 t8 8 q-4 8 -12 6 t-16 4 t-14 6 q-4 10 6 12 t20 -2 t18 6" fill="none" stroke="${dk(c)}" stroke-width="11" stroke-linecap="round"/>
    <path d="M42 40 q8 -6 16 0 t16 0 t8 8 q-4 8 -12 6 t-16 4 t-14 6 q-4 10 6 12 t20 -2 t18 6" fill="none" stroke="${lt(c, .2)}" stroke-width="6.5" stroke-linecap="round"/>`, "腸");
  A.heart = (c = "#d1475a") => svg(`${shadow()}
    <path d="M60 100 C30 80 14 62 14 42 C14 26 26 16 40 16 C50 16 56 22 60 30 C64 22 70 16 80 16 C94 16 106 26 106 42 C106 62 90 80 60 100z" fill="${c}" ${ln(c)}/>
    <path d="M46 26 C36 28 30 34 28 44" fill="none" stroke="${lt(c, .55)}" stroke-width="5" stroke-linecap="round"/>`, "心臓");
  A.vessel = (c = "#d1475a") => svg(`
    <path d="M8 40 C40 30 80 50 112 40 V80 C80 90 40 70 8 80z" fill="${lt(c, .55)}" ${ln(c)}/>
    <path d="M8 48 C40 38 80 58 112 48 V72 C80 82 40 62 8 72z" fill="${lt(c, .3)}"/>
    ${[[30, 58], [58, 60], [86, 58]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="6" fill="${c}" ${ln(c)}/><ellipse cx="${x}" cy="${y}" rx="4" ry="2.2" fill="${dk(c, .15)}" opacity=".5"/>`).join("")}`, "血管");
  A.hormone = (c = "#7a52a8") => svg(`${shadow()}
    <path d="M38 40 l14 -8 l14 8 v16 l-14 8 l-14 -8z M66 56 l14 -8 l14 8 v16 l-14 8 l-14 -8z M38 56 l-12 12 M24 70 v14" fill="${lt(c, .55)}" ${ln(c)}/>
    <circle cx="52" cy="24" r="5" fill="${c}" ${ln(c)}/><circle cx="94" cy="88" r="5" fill="#d1477a" ${ln("#d1477a")}/><circle cx="24" cy="88" r="5" fill="#e0782f" ${ln("#e0782f")}/>`, "ホルモン");
  A.mitochondria = (c = "#e0782f") => svg(`${shadow()}<ellipse cx="60" cy="58" rx="46" ry="26" fill="${lt(c, .3)}" ${ln(c)}/><path d="M22 58 q6 -16 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="${dk(c, .15)}" stroke-width="3"/><ellipse cx="44" cy="42" rx="12" ry="3" fill="${lt(c, .65)}"/>`, "ミトコンドリア");
  A.mouth = (c = "#e07a8a") => svg(`${shadow()}
    <path d="M14 52 C34 30 86 30 106 52 C86 86 34 86 14 52z" fill="${c}" ${ln(c)}/>
    <path d="M24 52 C40 44 80 44 96 52 C80 72 40 72 24 52z" fill="${dk(c, .45)}"/>
    ${[34, 46, 58, 70, 82].map(x => `<rect x="${x - 5}" y="47" width="10" height="9" rx="3" fill="#fff" stroke="#d9d4e4" stroke-width="1.2"/>`).join("")}
    <path d="M44 66 q16 6 32 0" fill="none" stroke="#f0a0b0" stroke-width="6" stroke-linecap="round"/>`, "口の中");
  A.tooth = (c = "#f4f1ea") => svg(`${shadow()}<path d="M30 20 C42 14 50 22 60 22 S78 14 90 20 C102 28 98 50 92 62 C88 74 86 100 76 100 C68 100 68 78 60 78 S52 100 44 100 C34 100 32 74 28 62 C22 50 18 28 30 20z" fill="${c}" stroke="#a8a2b8" stroke-width="${SW}" stroke-linejoin="round"/><path d="M36 30 q6 -4 12 -2" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`, "歯");
  A.eye = (c = "#4a8fd0") => svg(`<path d="M8 60 C28 30 92 30 112 60 C92 90 28 90 8 60z" fill="#fff" stroke="#8a84a0" stroke-width="${SW}"/><circle cx="60" cy="60" r="18" fill="${c}" ${ln(c)}/><circle cx="60" cy="60" r="8" fill="#1b1530"/><circle cx="54" cy="54" r="4" fill="#fff"/>`, "目");
  A.bone = (c = "#e8dcc0") => svg(`${shadow()}<path d="M30 36 a10 10 0 1 1 10 -14 L84 70 a10 10 0 1 1 14 10 a10 10 0 1 1 -14 10 L40 44 a10 10 0 1 1 -10 -8z" fill="${c}" stroke="#b8a888" stroke-width="${SW}" stroke-linejoin="round"/>`, "骨");
  A.sperm = (c = "#4a8fd0") => svg(`${shadow()}${[[44, 40], [70, 62], [40, 80]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="${c}" ${ln(c)}/><path d="M${x + 9} ${y} q10 -6 18 0 t18 0" fill="none" stroke="${dk(c)}" stroke-width="2.4" stroke-linecap="round"/>`).join("")}`, "精子");

  /* ================= 実験 ================= */
  A.dish = (c = "#9fd0c8") => svg(`${shadow(60, 100, 46)}
    <ellipse cx="60" cy="68" rx="48" ry="22" fill="${lt(c, .35)}" ${ln(c)}/>
    <ellipse cx="60" cy="62" rx="48" ry="22" fill="${lt(c, .6)}" ${ln(c)}/>
    <ellipse cx="60" cy="62" rx="40" ry="16" fill="${c}" opacity=".55"/>
    ${[[42, 60, 5, "#f0d080"], [64, 56, 4, "#e8a0a0"], [74, 66, 6, "#f0d080"], [52, 68, 3.5, "#c8a0e0"], [80, 58, 3, "#e8a0a0"]].map(([x, y, r, f]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .6}" fill="${f}" stroke="${dk(f)}" stroke-width="1.4"/>`).join("")}
    <path d="M24 54 q10 -8 26 -10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`, "シャーレ");
  A.zone = (c = "#9fd0c8") => svg(`${shadow(60, 100, 46)}
    <ellipse cx="60" cy="68" rx="48" ry="22" fill="${lt(c, .35)}" ${ln(c)}/><ellipse cx="60" cy="62" rx="48" ry="22" fill="#e8c878" ${ln(c)}/>
    <ellipse cx="60" cy="62" rx="24" ry="11" fill="${lt(c, .7)}" stroke="${dk(c, .2)}" stroke-width="1.4" stroke-dasharray="3 3"/><ellipse cx="60" cy="62" rx="7" ry="3.4" fill="#fff" ${ln("#c0b8d0")}/>`, "阻止円（菌が育たない輪）");
  A.tube = (c = "#8a6cc8") => svg(`${shadow(60, 108, 18)}
    <path d="M44 10 H76 M48 10 V88 a12 12 0 0 0 24 0 V10" fill="#fff" stroke="#8a84a0" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M50 52 H70 V88 a10 10 0 0 1 -20 0z" fill="${c}"/><path d="M50 52 H70" stroke="${dk(c)}" stroke-width="2"/>
    <path d="M54 18 V44" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/><circle cx="58" cy="70" r="2.4" fill="${lt(c, .6)}"/><circle cx="63" cy="80" r="1.8" fill="${lt(c, .6)}"/>`, "試験管");
  A.plate = (c = "#8a6cc8") => svg(`${shadow(60, 104, 50)}
    <rect x="10" y="30" width="100" height="66" rx="8" fill="#fff" stroke="#8a84a0" stroke-width="${SW}"/>
    ${Array.from({ length: 24 }, (_, i) => { const x = 22 + (i % 6) * 15.2, y = 44 + Math.floor(i / 6) * 13.4, k = i % 6; return `<circle cx="${x}" cy="${y}" r="5.4" fill="${mix(lt(c, .75), c, k / 5)}" stroke="#b8b2c8" stroke-width="1"/>`; }).join("")}`, "培養プレート");
  A.pipette = (c = "#2f8be0") => svg(`<path d="M74 8 l14 14 l-40 52 l-14 -14z" fill="#fff" stroke="#8a84a0" stroke-width="${SW}" stroke-linejoin="round"/><path d="M38 64 l10 10 l-22 26 l-4 -4z" fill="#e8e6ee" stroke="#8a84a0" stroke-width="${SW}" stroke-linejoin="round"/><path d="M80 16 l6 6 l-30 40 l-6 -6z" fill="${c}" opacity=".5"/>${drop(20, 104, .55, c)}`, "ピペット");
  A.microscope = (c = "#4a6fd0") => svg(`${shadow(60, 106, 40)}
    <rect x="26" y="94" width="68" height="10" rx="4" fill="${c}" ${ln(c)}/><path d="M76 94 V60 q0 -18 -18 -26" fill="none" stroke="${dk(c)}" stroke-width="9" stroke-linecap="round"/><path d="M76 94 V60 q0 -18 -18 -26" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
    <rect x="34" y="12" width="16" height="44" rx="4" fill="${lt(c, .4)}" ${ln(c)} transform="rotate(-24 42 34)"/><rect x="30" y="70" width="40" height="6" rx="2" fill="${lt(c, .2)}" ${ln(c)}/><path d="M44 58 v10" stroke="${dk(c)}" stroke-width="4"/>`, "顕微鏡");
  A.mouse = (c = "#b8b0c8") => svg(`${shadow(60, 100, 40)}
    <path d="M92 78 C104 80 110 90 102 98 C96 104 84 100 84 94" fill="none" stroke="#e8a8b0" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M20 74 C20 52 42 40 64 44 C86 48 96 62 94 78 C92 92 76 96 56 96 C34 96 20 90 20 74z" fill="${c}" ${ln(c)}/>
    <circle cx="34" cy="44" r="12" fill="${c}" ${ln(c)}/><circle cx="34" cy="44" r="6" fill="#f0b8c0"/>
    <path d="M16 72 l-8 -2 M16 76 l-8 2" stroke="#8a84a0" stroke-width="1.4"/><circle cx="12" cy="74" r="3" fill="#e88a9a"/><circle cx="28" cy="62" r="3" fill="#1b1530"/><circle cx="29" cy="61" r="1" fill="#fff"/>
    <ellipse cx="56" cy="58" rx="16" ry="5" fill="${lt(c, .55)}" transform="rotate(-8 56 58)"/>`, "マウス・ラット");
  A.oilDrop = (c = "#e8b84a") => svg(`${shadow(60, 104, 20)}${drop(60, 62, 3, c)}`, "精油のしずく");
  A.oilBottle = (c = "#a8642e") => svg(`${shadow(60, 108, 22)}
    <rect x="48" y="10" width="24" height="10" rx="3" fill="#3a3448" stroke="#1b1530" stroke-width="2"/><rect x="45" y="20" width="30" height="16" rx="3" fill="#2a2438" stroke="#1b1530" stroke-width="2"/>
    <path d="M42 40 h36 a6 6 0 0 1 6 6 v52 a6 6 0 0 1 -6 6 h-36 a6 6 0 0 1 -6 -6 v-52 a6 6 0 0 1 6 -6z" fill="${c}" ${ln(c)}/>
    <rect x="42" y="56" width="36" height="28" rx="3" fill="#f6efe2" stroke="${dk(c, .2)}" stroke-width="1.4"/><path d="M48 66 h24 M48 74 h16" stroke="#c8bca8" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M44 46 v46" stroke="${lt(c, .5)}" stroke-width="3" stroke-linecap="round" opacity=".7"/>`, "精油のびん（一般的なイラスト）");
  A.oilSet = (c = "#a8642e") => svg(`${shadow(60, 108, 46)}
    ${[[30, .66, "#a8642e"], [60, .78, "#7a4a24"], [90, .66, "#b87a3a"]].map(([x, s, f]) => `<g transform="translate(${x} 104) scale(${s}) translate(-60 -104)"><rect x="48" y="10" width="24" height="10" rx="3" fill="#3a3448"/><rect x="45" y="20" width="30" height="16" rx="3" fill="#2a2438"/><path d="M42 40 h36 a6 6 0 0 1 6 6 v52 a6 6 0 0 1 -6 6 h-36 a6 6 0 0 1 -6 -6 v-52 a6 6 0 0 1 6 -6z" fill="${f}" stroke="${dk(f)}" stroke-width="${SW / s}"/><rect x="42" y="56" width="36" height="28" rx="3" fill="#f6efe2"/></g>`).join("")}`, "いくつかの精油");
  A.papers = (c = "#8a6cc8") => svg(`${shadow(60, 106, 42)}
    ${[[30, 30, -10], [44, 24, -3], [58, 20, 6]].map(([x, y, r], i) => `<g transform="rotate(${r} ${x + 22} ${y + 34})"><rect x="${x}" y="${y}" width="44" height="66" rx="4" fill="#fff" stroke="#9a94b0" stroke-width="${SW}"/><rect x="${x + 6}" y="${y + 8}" width="24" height="4" rx="2" fill="${i === 2 ? c : "#d8d4e4"}"/>${[18, 26, 34, 42, 50].map(d => `<rect x="${x + 6}" y="${y + d}" width="${d % 16 ? 32 : 26}" height="2.6" rx="1.3" fill="#e4e0ee"/>`).join("")}</g>`).join("")}`, "研究のまとめ（複数の論文）");
  A.chart = (c = "#2f8be0") => svg(`${shadow(60, 104, 42)}<path d="M16 96 H104 M16 96 V18" stroke="#8a84a0" stroke-width="${SW}" stroke-linecap="round"/><path d="M22 80 L44 62 L64 70 L96 30" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${[[22, 80], [44, 62], [64, 70], [96, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#fff" stroke="${c}" stroke-width="3"/>`).join("")}`, "測定データ");

  /* ================= 人 ================= */
  const person = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-30" r="12" fill="${lt(c, .2)}" ${ln(c)}/><path d="M-20 14 C-20 -8 -12 -14 0 -14 S20 -8 20 14z" fill="${c}" ${ln(c)}/></g>`;
  A.person = (c = "#d1477a") => svg(`${shadow(60, 104, 26)}${person(60, 88, 1.5, c)}`, "人");
  A.people = (c = "#d1477a") => svg(`${shadow(60, 104, 48)}${person(30, 90, 1.05, mix(c, "#8a6cc8", .4))}${person(90, 90, 1.05, mix(c, "#2f8be0", .4))}${person(60, 96, 1.25, c)}`, "参加した人たち");
  A.child = (c = "#e0782f") => svg(`${shadow(60, 104, 22)}<g transform="translate(60 96) scale(1.25)"><circle cx="0" cy="-34" r="14" fill="${lt(c, .25)}" ${ln(c)}/><path d="M-10 -40 q10 -10 20 0" fill="none" stroke="${dk(c)}" stroke-width="2.6"/><path d="M-16 4 C-16 -12 -10 -18 0 -18 S16 -12 16 4z" fill="${c}" ${ln(c)}/></g>`, "子ども");
  A.baby = (c = "#e0a24a") => svg(`${shadow(60, 104, 30)}<ellipse cx="60" cy="80" rx="30" ry="18" fill="${lt(c, .4)}" ${ln(c)}/><circle cx="60" cy="48" r="22" fill="#f6d8bc" ${ln("#e0b090")}/><path d="M52 50 q2 2 4 0 M64 50 q2 2 4 0" fill="none" stroke="#6a5040" stroke-width="2" stroke-linecap="round"/><circle cx="60" cy="58" r="2.4" fill="#e88a9a"/><path d="M50 30 q10 -8 20 0" fill="none" stroke="#8a6a50" stroke-width="2.4" stroke-linecap="round"/>`, "赤ちゃん");
  A.pregnant = (c = "#c25a8a") => svg(`${shadow(60, 106, 26)}<circle cx="54" cy="20" r="11" fill="${lt(c, .25)}" ${ln(c)}/><path d="M44 36 h18 c2 10 20 14 20 34 c0 12 -10 16 -20 16 h-6 l-2 18 h-12 l2 -34 c-6 -10 -6 -24 0 -34z" fill="${c}" ${ln(c)}/><ellipse cx="72" cy="66" rx="4" ry="9" fill="${lt(c, .5)}"/>`, "妊娠中の人");
  A.elderly = (c = "#7a8aa8") => svg(`${shadow(60, 104, 26)}${person(56, 90, 1.45, c)}<path d="M84 104 V62 q0 -6 6 -6" fill="none" stroke="#8a6a50" stroke-width="3.4" stroke-linecap="round"/>`, "高齢の人");
  A.body = (c = "#8a84a0") => svg(`<circle cx="60" cy="16" r="10" fill="${lt(c, .6)}" ${ln(c)}/><path d="M44 30 h32 l8 34 h-8 l-4 -20 v62 h-10 v-36 h-4 v36 h-10 v-62 l-4 20 h-8z" fill="${lt(c, .6)}" ${ln(c)}/>`, "人のからだ");

  /* ================= 植物・精油 ================= */
  A.thyme = (c = "#6f9a58") => svg(`${shadow()}
    ${[[40, 102, -8], [60, 104, 0], [80, 102, 8]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})"><path d="M${x} ${y} V24" stroke="${dk(c, .3)}" stroke-width="2.2" stroke-linecap="round"/>${Array.from({ length: 7 }, (_, i) => `<ellipse cx="${x - 6}" cy="${30 + i * 10}" rx="6" ry="3.4" fill="${i % 2 ? c : lt(c, .15)}" stroke="${dk(c)}" stroke-width="1.6" transform="rotate(-30 ${x - 6} ${30 + i * 10})"/><ellipse cx="${x + 6}" cy="${34 + i * 10}" rx="6" ry="3.4" fill="${i % 2 ? lt(c, .15) : c}" stroke="${dk(c)}" stroke-width="1.6" transform="rotate(30 ${x + 6} ${34 + i * 10})"/>`).join("")}</g>`).join("")}`, "タイム");
  A.clove = (c = "#8a5a3e") => svg(`${shadow()}
    ${[[40, 98, -24], [60, 100, -4], [80, 98, 18]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})"><path d="M${x - 4} ${y} L${x - 3} 40 h6 L${x + 4} ${y}z" fill="${c}" ${ln(c)}/><path d="M${x - 10} 40 l10 -6 l10 6 l-4 4 h-12z" fill="${dk(c, .1)}" ${ln(c)}/><circle cx="${x}" cy="27" r="9" fill="${lt(c, .2)}" ${ln(c)}/><circle cx="${x - 3}" cy="24" r="2.6" fill="${lt(c, .55)}"/></g>`).join("")}`, "クローブ");
  A.lavender = (c = "#8a6cc8") => svg(`${shadow()}
    ${[[42, -10], [60, 0], [78, 10]].map(([x, r]) => `<g transform="rotate(${r} ${x} 104)"><path d="M${x} 104 V22" stroke="#6f9a58" stroke-width="2.6" stroke-linecap="round"/>${Array.from({ length: 6 }, (_, i) => `<ellipse cx="${x - 4}" cy="${18 + i * 7}" rx="4.4" ry="5.4" fill="${i % 2 ? c : lt(c, .2)}" stroke="${dk(c)}" stroke-width="1.4"/><ellipse cx="${x + 4}" cy="${21 + i * 7}" rx="4.4" ry="5.4" fill="${i % 2 ? lt(c, .2) : c}" stroke="${dk(c)}" stroke-width="1.4"/>`).join("")}${leaf(x, 86, -130, "#6f9a58", .6)}</g>`).join("")}`, "ラベンダー");
  A.citrus = (c = "#f0b42a") => svg(`${shadow()}
    <circle cx="50" cy="66" r="30" fill="${c}" ${ln(c)}/>${[...Array(5)].map((_, i) => `<circle cx="${42 + (i * 9) % 20}" cy="${56 + (i * 13) % 22}" r="1.3" fill="${dk(c, .2)}"/>`).join("")}
    <g transform="translate(86 74)"><circle r="20" fill="${lt(c, .5)}" ${ln(c)}/><circle r="15" fill="${lt(c, .2)}"/>${Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="0" x2="${15 * Math.cos(i * Math.PI / 4)}" y2="${15 * Math.sin(i * Math.PI / 4)}" stroke="${lt(c, .6)}" stroke-width="2"/>`).join("")}<circle r="3" fill="${lt(c, .7)}"/></g>
    ${leaf(52, 36, -70, "#6f9a58", .8)}<ellipse cx="38" cy="54" rx="7" ry="4" fill="${lt(c, .6)}" transform="rotate(-30 38 54)"/>`, "柑橘");
  A.mint = (c = "#4aa06a") => svg(`${shadow()}<path d="M60 106 V30" stroke="${dk(c, .3)}" stroke-width="3" stroke-linecap="round"/>
    ${[[60, 84, 200, 1.1], [60, 84, -20, 1.1], [60, 60, 210, .95], [60, 60, -30, .95], [60, 38, 230, .75], [60, 38, -50, .75]].map(([x, y, r, s]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0 C6 -14 30 -16 38 0 C30 16 6 14 0 0z" fill="${c}" ${ln(c)}/><path d="M2 0 H32 M12 0 l6 -6 M12 0 l6 6 M22 0 l5 -5 M22 0 l5 5" stroke="${dk(c, .2)}" stroke-width="1.3" fill="none"/></g>`).join("")}`, "ミント・ペパーミント");
  A.rosemary = (c = "#5a8a6a") => svg(`${shadow()}${[[44, -12], [64, 4], [82, 16]].map(([x, r]) => `<g transform="rotate(${r} ${x} 104)"><path d="M${x} 104 V20" stroke="#7a5a3e" stroke-width="2.4" stroke-linecap="round"/>${Array.from({ length: 10 }, (_, i) => `<path d="M${x} ${26 + i * 7.6} l${i % 2 ? -14 : 14} -4" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>`).join("")}</g>`).join("")}`, "ローズマリー");
  A.leaves = (c = "#5a9a5a") => svg(`${shadow()}<path d="M60 106 C60 80 58 60 52 40" fill="none" stroke="${dk(c, .3)}" stroke-width="2.6" stroke-linecap="round"/>${leaf(56, 70, -150, c, 1.2)}${leaf(58, 62, -30, lt(c, .12), 1.2)}${leaf(52, 40, -100, c, 1)}`, "植物の葉");
  A.flower = (c = "#d1477a") => svg(`${shadow()}<path d="M60 106 V62" stroke="#5a9a5a" stroke-width="3" stroke-linecap="round"/>${leaf(60, 92, -150, "#5a9a5a", .9)}${Array.from({ length: 6 }, (_, i) => `<ellipse cx="60" cy="26" rx="10" ry="18" fill="${i % 2 ? c : lt(c, .25)}" ${ln(c)} transform="rotate(${i * 60} 60 44)"/>`).join("")}<circle cx="60" cy="44" r="9" fill="#f0c040" ${ln("#f0c040")}/>`, "花");
  A.root = (c = "#d8a050") => svg(`${shadow()}<path d="M24 64 C22 48 40 44 52 50 C60 38 78 40 82 52 C96 50 104 62 96 72 C92 84 76 84 70 76 C62 86 44 84 40 76 C30 80 24 74 24 64z" fill="${c}" ${ln(c)}/><path d="M36 60 h8 M60 58 h10 M78 66 h8 M50 70 h6" stroke="${dk(c, .2)}" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="44" cy="56" rx="7" ry="3" fill="${lt(c, .55)}"/>${leaf(70, 44, -80, "#5a9a5a", .7)}`, "根（ジンジャーなど）");
  A.bark = (c = "#a8643e") => svg(`${shadow()}${[[36, -10], [58, 4], [80, 16]].map(([x, r]) => `<g transform="rotate(${r} ${x} 60)"><rect x="${x - 9}" y="14" width="18" height="88" rx="8" fill="${c}" ${ln(c)}/><path d="M${x - 2} 16 C${x + 6} 36 ${x - 6} 60 ${x + 2} 100" fill="none" stroke="${dk(c, .15)}" stroke-width="2"/><ellipse cx="${x}" cy="15" rx="9" ry="4" fill="${lt(c, .3)}" ${ln(c)}/></g>`).join("")}`, "樹皮（シナモンなど）");
  A.resin = (c = "#e8b85a") => svg(`${shadow()}${[[40, 70, 16], [70, 60, 20], [86, 84, 12], [52, 90, 11]].map(([x, y, r]) => `<path d="M${x - r} ${y} C${x - r} ${y - r * 1.4} ${x + r} ${y - r * 1.2} ${x + r} ${y} C${x + r} ${y + r} ${x - r} ${y + r} ${x - r} ${y}z" fill="${c}" ${ln(c)}/><ellipse cx="${x - r * .35}" cy="${y - r * .35}" rx="${r * .3}" ry="${r * .2}" fill="${lt(c, .6)}"/>`).join("")}`, "樹脂（フランキンセンスなど）");
  A.conifer = (c = "#3f7a5a") => svg(`${shadow()}<path d="M60 10 L86 46 H72 L94 74 H70 L98 100 H22 L50 74 H26 L48 46 H34z" fill="${c}" ${ln(c)}/><rect x="54" y="100" width="12" height="8" fill="#8a5a3e"/><path d="M50 30 l-8 12" stroke="${lt(c, .4)}" stroke-width="3" stroke-linecap="round"/>`, "針葉樹（ヒノキなど）");

  /* ================= 環境・暮らし ================= */
  A.fishWhole = (c = "#6f9aa2") => svg(`${shadow(56, 96, 46)}
    <path d="M94 56 L114 36 L112 80z" fill="${dk(c, .1)}" ${ln(c)}/>
    <path d="M10 58 C24 30 62 26 94 56 C62 88 24 84 10 58z" fill="${c}" ${ln(c)}/>
    <path d="M40 32 C52 18 66 22 72 38" fill="${dk(c, .1)}" ${ln(c)}/>
    <path d="M22 66 C40 80 66 80 86 64" fill="${lt(c, .55)}" opacity=".8"/>
    <path d="M34 42 C30 52 30 64 34 74" fill="none" stroke="${dk(c, .3)}" stroke-width="2.2"/>
    ${[48, 58, 68, 78].map(x => `<path d="M${x} 46 q6 6 0 12 M${x} 58 q6 6 0 12" fill="none" stroke="${dk(c, .15)}" stroke-width="1.5" opacity=".7"/>`).join("")}
    <circle cx="24" cy="54" r="5" fill="#fff" ${ln(c)}/><circle cx="25" cy="54" r="2.4" fill="#1b1530"/>`, "魚まるごと");
  A.fishFillet = (c = "#e0907a") => svg(`${shadow(60, 96, 46)}
    <path d="M14 60 C16 38 46 30 72 34 C92 38 104 50 112 60 C104 70 92 82 72 86 C46 90 16 82 14 60z" fill="${c}" ${ln(c)}/>
    ${[30, 44, 58, 72, 86].map((x, i) => `<path d="M${x} ${36 + i} C${x + 10} 50 ${x + 10} 70 ${x} ${84 - i}" fill="none" stroke="${lt(c, .6)}" stroke-width="3.2" stroke-linecap="round"/>`).join("")}
    <path d="M18 54 C30 44 50 40 66 42" fill="none" stroke="${lt(c, .75)}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`, "切り身");
  A.water = (c = "#4a9ad8") => svg(`${shadow(60, 106, 24)}<path d="M36 14 H84 L78 100 a6 6 0 0 1 -6 6 H48 a6 6 0 0 1 -6 -6z" fill="#f4f8fc" stroke="#8aa4c0" stroke-width="${SW}" stroke-linejoin="round"/><path d="M39 44 C50 40 70 48 81 44 L78 100 a6 6 0 0 1 -6 6 H48 a6 6 0 0 1 -6 -6z" fill="${c}" opacity=".85"/><path d="M44 22 L48 96" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".9"/>`, "水");
  A.tap = (c = "#4a9ad8") => svg(`<path d="M20 30 H64 a10 10 0 0 1 10 10 V50" fill="none" stroke="#8a94a8" stroke-width="12" stroke-linecap="round"/><path d="M20 30 H64 a10 10 0 0 1 10 10 V50" fill="none" stroke="#c8d0dc" stroke-width="7" stroke-linecap="round"/><rect x="34" y="16" width="16" height="8" rx="3" fill="#8a94a8"/>${drop(74, 72, 1.1, c)}${drop(74, 100, .7, c)}`, "水道水");
  A.food = (c = "#e0782f") => svg(`${shadow(60, 100, 46)}<ellipse cx="60" cy="74" rx="50" ry="18" fill="#fff" stroke="#b8b2c8" stroke-width="${SW}"/><ellipse cx="60" cy="70" rx="36" ry="11" fill="#f4f1ea"/><path d="M36 68 C40 52 58 48 66 56 C76 48 88 58 84 68z" fill="${c}" ${ln(c)}/>${leaf(46, 62, -40, "#5a9a5a", .55)}<circle cx="74" cy="62" r="5" fill="#d1475a" ${ln("#d1475a")}/>`, "食べもの");
  A.plastic = (c = "#7ab8d8") => svg(`${shadow(60, 106, 26)}<rect x="48" y="8" width="24" height="12" rx="3" fill="${dk(c, .2)}" ${ln(c)}/><path d="M48 20 h24 l6 12 v64 a8 8 0 0 1 -8 8 h-20 a8 8 0 0 1 -8 -8 v-64z" fill="${lt(c, .55)}" ${ln(c)}/><path d="M44 52 h32 M44 72 h32" stroke="${c}" stroke-width="2"/><path d="M50 36 V96" stroke="#fff" stroke-width="3" stroke-linecap="round"/>${[[60, 60, 2], [66, 82, 1.6], [56, 90, 1.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${dk(c)}"/>`).join("")}`, "プラスチック容器");
  A.microplastic = (c = "#7ab8d8") => svg(`${shadow()}${[[30, 40, 0], [70, 34, 30], [52, 64, 60], [88, 70, 15], [34, 84, 45], [74, 92, 70]].map(([x, y, r], i) => `<path d="M${x - 9} ${y - 4} l8 -6 l10 4 l2 9 l-9 6 l-10 -3z" fill="${[c, "#e88a9a", "#f0c040", "#8ac0a0"][i % 4]}" ${ln([c, "#e88a9a", "#f0c040", "#8ac0a0"][i % 4])} transform="rotate(${r} ${x} ${y})"/>`).join("")}`, "微小なプラスチック");
  A.cosmetic = (c = "#e8a0b8") => svg(`${shadow(60, 104, 36)}<rect x="24" y="56" width="72" height="44" rx="10" fill="${lt(c, .55)}" ${ln(c)}/><rect x="20" y="42" width="80" height="18" rx="8" fill="${c}" ${ln(c)}/><path d="M34 74 h52" stroke="${lt(c, .2)}" stroke-width="3" stroke-linecap="round"/><path d="M30 64 V92" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`, "化粧品・クリーム");
  A.shampoo = (c = "#5ab0b8") => svg(`${shadow(60, 106, 24)}<rect x="52" y="8" width="16" height="10" rx="2" fill="${dk(c, .2)}"/><path d="M60 8 h18" stroke="${dk(c, .2)}" stroke-width="4" stroke-linecap="round"/><rect x="48" y="18" width="24" height="10" rx="3" fill="${dk(c, .1)}" ${ln(c)}/><path d="M40 28 h40 a6 6 0 0 1 6 6 v62 a8 8 0 0 1 -8 8 h-36 a8 8 0 0 1 -8 -8 v-62 a6 6 0 0 1 6 -6z" fill="${c}" ${ln(c)}/><ellipse cx="60" cy="64" rx="14" ry="18" fill="${lt(c, .6)}"/><path d="M42 36 V92" stroke="${lt(c, .5)}" stroke-width="3" stroke-linecap="round"/>`, "シャンプー");
  A.detergent = (c = "#4a8fd0") => svg(`${shadow(60, 106, 34)}<path d="M28 30 h56 a6 6 0 0 1 6 6 v62 a6 6 0 0 1 -6 6 h-56 a6 6 0 0 1 -6 -6 v-62 a6 6 0 0 1 6 -6z" fill="${c}" ${ln(c)}/><path d="M74 30 v-10 a8 8 0 0 1 8 -8 h8 a8 8 0 0 1 8 8 v36" fill="none" stroke="${dk(c)}" stroke-width="6" stroke-linecap="round"/><rect x="34" y="12" width="28" height="18" rx="3" fill="${dk(c, .1)}" ${ln(c)}/><circle cx="56" cy="68" r="16" fill="#fff" opacity=".9"/>${[[50, 64, 5], [60, 72, 4], [58, 62, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="1.6"/>`).join("")}`, "洗剤");
  A.spray = (c = "#5aa8a0") => svg(`${shadow(60, 106, 24)}<rect x="42" y="38" width="36" height="66" rx="8" fill="${c}" ${ln(c)}/><path d="M48 38 V22 h18 l14 6 v6 h-10 v4" fill="${dk(c, .1)}" ${ln(c)}/><rect x="48" y="58" width="24" height="26" rx="3" fill="#fff" opacity=".85"/>${[[92, 24], [100, 32], [96, 40], [104, 22], [106, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${lt(c, .2)}"/>`).join("")}`, "スプレー");
  A.diffuser = (c = "#a88ac8") => svg(`${shadow(60, 106, 30)}<path d="M30 70 C30 50 90 50 90 70 L84 100 H36z" fill="${lt(c, .5)}" ${ln(c)}/><ellipse cx="60" cy="62" rx="30" ry="8" fill="${c}" ${ln(c)}/><path d="M52 52 C44 40 60 34 54 22 M66 52 C74 40 58 32 66 18" fill="none" stroke="#b8b2c8" stroke-width="3" stroke-linecap="round" opacity=".8"/>`, "ディフューザー（香り）");
  A.air = (c = "#7ab8d8") => svg(`<path d="M12 38 H70 a12 12 0 1 0 -12 -12 M12 60 H90 a12 12 0 1 1 -12 12 M12 82 H54" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`, "空気");
  A.soil = (c = "#a8784a") => svg(`<path d="M8 54 C30 46 50 58 70 50 S100 48 112 54 V100 H8z" fill="${c}" ${ln(c)}/>${[[24, 70], [50, 82], [78, 68], [96, 88], [38, 92]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="${dk(c, .2)}"/>`).join("")}<path d="M60 50 V24" stroke="#5a9a5a" stroke-width="3" stroke-linecap="round"/>${leaf(60, 32, -140, "#5a9a5a", .7)}${leaf(60, 30, -40, "#6aaa6a", .7)}`, "土");
  A.sea = (c = "#3a86c0") => svg(`<path d="M6 40 q12 -10 24 0 t24 0 t24 0 t24 0 t12 0 V108 H6z" fill="${c}" ${ln(c)}/><path d="M6 60 q12 -8 24 0 t24 0 t24 0 t24 0 t12 0" fill="none" stroke="${lt(c, .4)}" stroke-width="3"/><path d="M20 84 C28 76 40 76 46 84 C40 92 28 92 20 84z M46 84 l6 -5 v10z" fill="${lt(c, .5)}"/>`, "海");
  A.clothes = (c = "#7a8ad8") => svg(`${shadow(60, 104, 40)}<path d="M40 14 L20 26 L10 48 L26 54 L30 46 V100 H90 V46 L94 54 L110 48 L100 26 L80 14 C76 24 44 24 40 14z" fill="${c}" ${ln(c)}/><path d="M44 16 C50 26 70 26 76 16" fill="none" stroke="${dk(c, .1)}" stroke-width="2"/>`, "衣類");
  A.sofa = (c = "#c88a5a") => svg(`${shadow(60, 104, 50)}<rect x="22" y="34" width="76" height="40" rx="10" fill="${lt(c, .15)}" ${ln(c)}/><rect x="10" y="56" width="22" height="38" rx="8" fill="${c}" ${ln(c)}/><rect x="88" y="56" width="22" height="38" rx="8" fill="${c}" ${ln(c)}/><rect x="28" y="66" width="64" height="24" rx="6" fill="${c}" ${ln(c)}/><path d="M18 94 v8 M102 94 v8" stroke="${dk(c)}" stroke-width="4" stroke-linecap="round"/>`, "家具");
  A.pill = (c = "#e0782f") => svg(`${shadow()}<g transform="rotate(-30 60 60)"><rect x="22" y="44" width="76" height="32" rx="16" fill="#fff" stroke="#9a94b0" stroke-width="${SW}"/><path d="M60 44 h22 a16 16 0 0 1 0 32 h-22z" fill="${c}" ${ln(c)}/></g><circle cx="86" cy="92" r="11" fill="#fff" stroke="#9a94b0" stroke-width="${SW}"/><path d="M80 92 h12" stroke="#9a94b0" stroke-width="2"/>`, "くすり");
  A.cow = (c = "#5a4a3e") => svg(`${shadow(60, 104, 44)}<rect x="22" y="46" width="70" height="36" rx="14" fill="#f4f1ea" ${ln("#8a84a0")}/><path d="M36 50 c8 0 10 10 4 14 c-6 4 -10 -4 -4 -14z M66 60 c10 -2 14 8 6 12 c-8 4 -12 -6 -6 -12z" fill="${c}"/><rect x="28" y="80" width="8" height="18" rx="3" fill="#f4f1ea" ${ln("#8a84a0")}/><rect x="76" y="80" width="8" height="18" rx="3" fill="#f4f1ea" ${ln("#8a84a0")}/><ellipse cx="98" cy="50" rx="14" ry="12" fill="#f4f1ea" ${ln("#8a84a0")}/><ellipse cx="104" cy="56" rx="7" ry="5" fill="#f0b8c0"/>`, "家畜");

  const ART = (name, tint) => (A[name] ? A[name](tint || undefined) : A.cell(tint || undefined));
  window.Illus = { ART, names: Object.keys(A), lt, dk, mix };
})();

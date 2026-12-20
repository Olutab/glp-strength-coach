import PDFDocument from 'pdfkit';
import { writeFileSync, mkdirSync, statSync, createWriteStream } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const PRODUCT_DIR = path.join(root, 'product');
const PUB_IMG = path.join(root, 'public', 'images');
mkdirSync(PRODUCT_DIR, { recursive: true });

const INK = '#23201A', ACCENT = '#2F6B4F', WARN = '#9A3412', BG = '#FAF6EF', SURF = '#F0E9DC', AMBER = '#B45309', MUTED = '#8a8378';
const SITE = 'GLP-1 Strength Coach';
const URL = 'glp-strength-coach.vercel.app';

// ---------------- Branded cover (SVG -> PNG) ----------------
const coverSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1600" viewBox="0 0 1200 1600">
<rect width="1200" height="1600" fill="${BG}"/>
<rect x="0" y="0" width="1200" height="26" fill="${ACCENT}"/>
<rect x="90" y="150" width="120" height="10" fill="${WARN}"/>
<text x="90" y="230" font-family="Georgia, serif" font-size="34" letter-spacing="6" fill="${ACCENT}">GLP-1 STRENGTH COACH</text>
<text x="90" y="420" font-family="Georgia, serif" font-size="118" font-weight="bold" fill="${INK}">The 12-Week</text>
<text x="90" y="560" font-family="Georgia, serif" font-size="118" font-weight="bold" fill="${INK}">Muscle-First</text>
<text x="90" y="700" font-family="Georgia, serif" font-size="118" font-weight="bold" fill="${INK}">Protocol</text>
<text x="90" y="800" font-family="Helvetica, Arial, sans-serif" font-size="38" fill="${INK}">Strength training that respects your medication.</text>
<text x="90" y="856" font-family="Helvetica, Arial, sans-serif" font-size="38" fill="${INK}">A printable workbook for adults over 50 on GLP-1s.</text>
<rect x="90" y="980" width="320" height="150" rx="14" fill="${ACCENT}"/>
<text x="118" y="1046" font-family="Helvetica, Arial, sans-serif" font-size="40" font-weight="bold" fill="#FFFFFF">GREEN · GO</text>
<text x="118" y="1096" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#FFFFFF">Run the planned session</text>
<rect x="450" y="980" width="320" height="150" rx="14" fill="${AMBER}"/>
<text x="478" y="1046" font-family="Helvetica, Arial, sans-serif" font-size="40" font-weight="bold" fill="#FFFFFF">AMBER</text>
<text x="478" y="1096" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#FFFFFF">Modify · deload variant</text>
<rect x="810" y="980" width="300" height="150" rx="14" fill="${WARN}"/>
<text x="838" y="1046" font-family="Helvetica, Arial, sans-serif" font-size="40" font-weight="bold" fill="#FFFFFF">RED · STOP</text>
<text x="838" y="1096" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#FFFFFF">Walk, protein, rest</text>
<text x="90" y="1290" font-family="Helvetica, Arial, sans-serif" font-size="30" fill="${INK}">Color-coded daily rules · 3-phase timeline · Printable 12-week log</text>
<text x="90" y="1344" font-family="Helvetica, Arial, sans-serif" font-size="30" fill="${INK}">Protein anchors for small appetites · Rough-day playbooks</text>
<rect x="0" y="1520" width="1200" height="80" fill="${SURF}"/>
<text x="90" y="1570" font-family="Helvetica, Arial, sans-serif" font-size="28" fill="${INK}">Not medical advice. Training guidance only. ${URL}</text>
</svg>`;

// ---------------- PDF with measured layout ----------------
const doc = new PDFDocument({ size: 'A4', margins: { top: 56, bottom: 56, left: 64, right: 64 } });
const outPdf = path.join(PRODUCT_DIR, 'glp1-muscle-first-protocol.pdf');
const stream = createWriteStream(outPdf);
doc.pipe(stream);
const W = doc.page.width, H = doc.page.height, M = 64, CW = W - 128;
let pn = 0;

const bg = () => doc.rect(0, 0, W, H).fill(BG);
const footer = () => {
  pn++;
  doc.fillColor(MUTED).font('Helvetica').fontSize(8.5)
    .text(`${SITE} · The 12-Week Muscle-First Protocol · ${pn}`, M, H - 40, { width: CW, align: 'center' })
    .text('Training guidance, not medical advice.', M, H - 28, { width: CW, align: 'center' });
};
const newPage = () => { doc.addPage(); bg(); footer(); };
const kicker = () => {
  doc.font('Helvetica-Bold').fontSize(8.5).fillColor(ACCENT).text('GLP-1 STRENGTH COACH · PREMIUM WORKBOOK', M, 40, { width: CW, characterSpacing: 2 });
  doc.rect(M, 54, CW, 1).fill(SURF);
};
const h1 = t => { doc.font('Times-Bold').fontSize(26).fillColor(INK).text(t, M, 68, { width: CW }); };
const h2 = t => { doc.font('Times-Bold').fontSize(14).fillColor(ACCENT).text(t, M, doc.y + 14, { width: CW }); };
const para = t => { doc.font('Helvetica').fontSize(10.5).fillColor(INK).text(t, M, doc.y + 6, { width: CW, lineGap: 3 }); };
const bullet = t => { doc.font('Helvetica').fontSize(10.5).fillColor(INK).text('•  ' + t, M + 10, doc.y + 4, { width: CW - 20, lineGap: 2 }); };

// Colored rule block: height MEASURED from the text, never guessed
function colorBlock(col, lab, items) {
  const inner = CW - 32;
  doc.font('Helvetica-Bold').fontSize(12.5);
  const hL = doc.heightOfString(lab, { width: inner });
  const str = items.map(i => '•  ' + i).join('\n');
  doc.font('Helvetica').fontSize(10);
  const hB = doc.heightOfString(str, { width: inner, lineGap: 2 });
  const h = 14 + hL + 6 + hB + 14;
  const y0 = doc.y + 10;
  doc.roundedRect(M, y0, CW, h, 8).fill(col);
  doc.font('Helvetica-Bold').fontSize(12.5).fillColor('#FFFFFF').text(lab, M + 16, y0 + 14, { width: inner });
  doc.font('Helvetica').fontSize(10).fillColor('#FFFFFF').text(str, M + 16, y0 + 14 + hL + 6, { width: inner, lineGap: 2 });
  doc.y = y0 + h + 10;
  doc.fillColor(INK);
}

// Simple aligned table
function table(heads, cols, rows) {
  let ty = doc.y + 12;
  doc.font('Helvetica-Bold').fontSize(9.5).fillColor(ACCENT);
  heads.forEach((hd, i) => doc.text(hd, M + cols[i][0], ty, { width: cols[i][1] }));
  ty += 16; doc.rect(M, ty - 4, CW, 1).fill(SURF); ty += 6;
  for (const r of rows) {
    doc.font('Helvetica').fontSize(9.5).fillColor(INK);
    r.forEach((cell, i) => doc.text(cell, M + cols[i][0], ty, { width: cols[i][1] }));
    ty += 22; doc.rect(M, ty - 6, CW, 0.5).fill(SURF); ty += 4;
  }
  doc.y = ty + 6;
}

// ---- Page 1: cover ----
bg(); footer();
doc.rect(0, 0, W, 12).fill(ACCENT);
doc.rect(M, 96, 60, 5).fill(WARN);
doc.font('Helvetica-Bold').fontSize(11).fillColor(ACCENT).text('GLP-1 STRENGTH COACH', M, 122, { characterSpacing: 3 });
doc.font('Times-Bold').fontSize(40).fillColor(INK).text('The 12-Week\nMuscle-First\nProtocol', M, 164, { width: CW, lineGap: 4 });
doc.font('Helvetica').fontSize(13).fillColor(INK).text('Strength training that respects your medication.\nA printable workbook for adults over 50 on GLP-1s.', M, 336, { width: CW, lineGap: 4 });
const chips = [[ACCENT, 'GREEN · GO', 'Run the planned session'], [AMBER, 'AMBER', 'Modify · deload variant'], [WARN, 'RED · STOP', 'Walk, protein, rest']];
chips.forEach(([col, lab, sub], i) => {
  const x = M + i * 157;
  doc.roundedRect(x, 408, 145, 92, 8).fill(col);
  doc.font('Helvetica-Bold').fontSize(12.5).fillColor('#FFFFFF').text(lab, x + 10, 422, { width: 125 });
  doc.font('Helvetica').fontSize(9).fillColor('#FFFFFF').text(sub, x + 10, 444, { width: 125 });
});
doc.font('Helvetica').fontSize(11).fillColor(INK).text('Color-coded daily rules  ·  3-phase timeline  ·  Printable 12-week log\nProtein anchors for small appetites  ·  Rough-day playbooks', M, 528, { width: CW, lineGap: 4 });
doc.rect(0, H - 90, W, 90).fill(SURF);
doc.font('Helvetica').fontSize(9.5).fillColor(INK).text(`Not medical advice. Training guidance only. ${URL}`, M, H - 52, { width: CW });

// ---- Page 2: start here ----
newPage(); kicker(); h1('Start here');
para('This workbook turns the free GLP-1 Strength Coach library into a single, ordered plan. It assumes nothing about your fitness history and everything about your medication: appetite will be small, energy will fluctuate, and the dose will escalate on a schedule you do not control.');
h2('How to use it, in five steps');
bullet('Every morning, log one number: energy 1–5. Ten seconds; a phone note is fine.');
bullet('Check the Traffic-Light Rules (page 3). Your number picks the colour; the colour picks the session.');
bullet('Follow the Phase Timeline (page 4). Phases follow your escalation weeks — do not jump early.');
bullet('Hit one protein anchor per meal (page 6). Small plates, protein first.');
bullet('Mark the log (page 8) each evening. Attendance, not perfection, is the metric.');
h2('What this is not');
bullet('Not medical advice. Dose, side-effects and safety questions belong to your prescriber.');
bullet('Not a weight-loss programme. The goal is muscle preservation and consistency.');
bullet('Not rigid. Every session has a named lighter version. Using it is following the plan.');

// ---- Page 3: traffic light ----
newPage(); kicker(); h1('The Traffic-Light Rules');
para('Your morning energy number chooses the colour. The colour chooses the day. No negotiating with yourself at 7am.');
colorBlock(ACCENT, 'GREEN — energy 4–5', ['Run the session exactly as written for this phase.', 'Protein anchor at every meal.', 'Log it and move on.']);
colorBlock(AMBER, 'AMBER — energy 2–3', ['Swap every exercise for its deload variant (listed in the free library).', 'Halve the sets. Keep the movement pattern.', 'Finish feeling better than you started. That is a win.']);
colorBlock(WARN, 'RED — energy 1, or any stop signal', ['No training. A 10–15 minute walk counts as the session.', 'Secure one protein anchor (a shake is fine).', 'Stop signals: chest pain, fainting, persistent vomiting, rapid unintentional weight loss — contact your clinician.']);
para('Two AMBER mornings in a row? Treat the next session as RED, then resume. Two RED days in a row? Take the deload week early — it is scheduled flexibility, not failure.');

// ---- Page 4: phase timeline ----
newPage(); kicker(); h1('The Phase Timeline');
para('Phases follow your medication escalation, not the calendar. If your dose changes mid-phase, repeat the current phase for two extra weeks before advancing.');
const barY = doc.y + 14;
const bw = (CW - 16) / 3;
[['PHASE 1 · WEEKS 1–4', ACCENT], ['PHASE 2 · WEEKS 5–8', AMBER], ['PHASE 3 · WEEKS 9–12', WARN]].forEach(([lab, col], i) => {
  const x = M + i * (bw + 8);
  doc.roundedRect(x, barY, bw, 30, 6).fill(col);
  doc.font('Helvetica-Bold').fontSize(9).fillColor('#FFFFFF').text(lab, x + 8, barY + 10, { width: bw - 16 });
});
doc.y = barY + 44; doc.fillColor(INK);
h2('Phase 1 — Attendance');
para('Dose-escalation window. Goal: show up. Every GREEN session runs at 2–3 reps in reserve. AMBER days use deload variants. Deload week: 4.');
h2('Phase 2 — Stimulus');
para('Add reps, or slow the lowering to 3 seconds — never add weight yet. Minimum two GREEN days per week. Deload week: 8.');
h2('Phase 3 — Progression');
para('Add the smallest load jump available (1–2 kg, or a firmer band). Keep 2 reps in reserve on every set. Deload week: 12, then re-test or repeat.');
h2('Deload weeks (4, 8, 12)');
para('All sessions become LOW-tier, 20 minutes, deload variants only. Deloads are part of the programme — they are when the adaptation consolidates.');

// ---- Page 5: weekly rhythm ----
newPage(); kicker(); h1('The Weekly Rhythm');
para('Three training days, two movement snacks, one full rest. Swap days freely; keep the spacing.');
table(['Day', 'GREEN day', 'AMBER day'], [[0, 40], [46, 210], [266, 200]], [
  ['Mon', 'Session A (phase plan)', 'Deload variants, halved'],
  ['Tue', '10–15 min walk + mobility', 'Same, shorter'],
  ['Wed', 'Session B (phase plan)', 'Deload variants, halved'],
  ['Thu', '10–15 min walk + mobility', 'Rest if RED'],
  ['Fri', 'Session C (phase plan)', 'Deload variants, halved'],
  ['Sat', 'Protein anchor focus + log review', 'Same'],
  ['Sun', 'Full rest', 'Full rest']
]);
para('Energy flips mid-session? Stop after the last completed set and log AMBER. A partial session still counts.');

// ---- Page 6: protein anchors ----
newPage(); kicker(); h1('Protein Anchors for Small Appetites');
para('On a GLP-1 your appetite budget is small, so protein per calorie is the metric that matters. One anchor per meal, protein first on the plate, before vegetables or carbs.');
h2('The three rules');
bullet('Anchor every meal: 25–35 g protein, in the smallest volume you can manage.');
bullet('Protein first, always. If you fill up halfway, the protein already landed.');
bullet('Zero-appetite day? A shake is a legitimate meal. Consistency beats cuisine.');
h2('Density table (from the verified free library)');
table(['Anchor', 'Protein', 'Note'], [[0, 195], [201, 60], [267, 200]], [
  ['Whey isolate, half scoop', '12–25 g', 'Lowest appetite cost'],
  ['Chicken breast, 70 g', '~22 g', 'Shred into soup on rough days'],
  ['Canned tuna, half tin', '~11 g', 'Zero prep'],
  ['Greek yoghurt, 150 g', '~15 g', 'Cold, easy, breakfast-safe'],
  ['Cottage cheese, 100 g', '~11 g', 'Slow-digesting evening anchor'],
  ['Two boiled eggs', '~12 g', 'Portable, no-cook day saver']
]);
para('Figures are per reference serving from the site library, sourced to USDA FoodData Central. Confirm total daily targets with your clinician or a registered dietitian.');

// ---- Page 7: rough-day playbooks ----
newPage(); kicker(); h1('Rough-Day Playbooks');
colorBlock(SURF, 'Nausea day', ['No training. A 10-minute walk outside.', 'Cold, bland protein: yoghurt or shake, small sips.', 'Ginger tea, electrolytes. Reassess tomorrow morning.']);
colorBlock(SURF, 'Injection-day fatigue', ['Pre-scheduled deload day every injection week.', 'Light mobility only if you feel like it — optional, not owed.', 'Early night. Fatigue past 3 days: contact your clinician.']);
colorBlock(SURF, 'Early satiety day', ['Halve every portion; double the meal count.', 'Protein first within 10 minutes of sitting down.', 'Stop at first comfort — the log still counts the anchor.']);
colorBlock(SURF, 'Low-appetite morning', ['Skip breakfast without guilt; mid-morning shake instead.', 'Keep lunch and dinner anchors non-negotiable.', 'If 24h passes with no food: contact your clinician.']);

// ---- Page 8: the log ----
newPage(); kicker(); h1('The 12-Week Log');
para('One line per week. Two data points beat two hours of worry.');
table(['Wk', 'Phase', 'Energy avg', 'Sessions', 'Anchors', 'Notes'], [[0, 26], [30, 40], [74, 62], [140, 62], [206, 60], [270, 197]],
  Array.from({ length: 12 }, (_, i) => [String(i + 1), i < 4 ? '1' : i < 8 ? '2' : '3', '', '', '', '']));
para('Deload weeks 4, 8 and 12: write DELOAD in Notes and count it as a completed week.');

// ---- Page 9: safety ----
newPage(); kicker(); h1('Safety & Limits');
h2('Stop and contact a clinician for');
bullet('Chest pain, fainting, or severe shortness of breath.');
bullet('Persistent vomiting, or inability to keep fluids down.');
bullet('Rapid, unintentional weight loss beyond your agreed plan.');
bullet('Any symptom that worries you — worry is a valid signal.');
h2('How this workbook was built');
para('Every exercise, food figure and playbook in this workbook mirrors a page in the free GLP-1 Strength Coach library, where each number links to a public source (FDA labels, USDA FoodData Central, published trials, ACSM/NHS guidance) or is labelled as an estimate with its method stated.');
para('This workbook is training and nutrition guidance for adults over 50 using GLP-1 medications. It is not medical advice and does not predict results. Medication decisions belong to your prescriber.');
para(`Free companion library: ${URL} — every page referenced here lives there with full sourcing.`);
para(`© ${new Date().getFullYear()} ${SITE}. Personal-use licence: print as many copies as you need for yourself.`);

const done = new Promise(res => stream.on('finish', res));
doc.end();
await done;

writeFileSync(path.join(PRODUCT_DIR, 'cover.svg'), coverSvg);
await sharp(Buffer.from(coverSvg)).png().toFile(path.join(PUB_IMG, 'product-cover.png'));
console.log('✅ PDF written: product/glp1-muscle-first-protocol.pdf (' + (statSync(outPdf).size / 1024).toFixed(0) + ' KB, 9 pages)');
console.log('✅ Cover PNG written: public/images/product-cover.png (' + (statSync(path.join(PUB_IMG, 'product-cover.png')).size / 1024).toFixed(0) + ' KB)');
console.log('🔒 product/ is git-ignored — the paid file never touches your public repo.');
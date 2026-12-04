// Certificate of completion: drawn on a canvas (any script or alphabet works for the name), exported to PDF with jsPDF.
import { COURSE, MODULES } from './course.js';

const JSPDF = {
  src: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/4.2.1/jspdf.umd.min.js',
  integrity: 'sha384-qovJwSBbRDPP5cEjCp8S0UP66wrvnjaa60XMOGzTNanrThcrGfXfnZkvgY8N1KT3',
};

export function newCertificateId() {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** A 12-character code derived from the certificate details with SHA-256. */
export async function verificationCode({ name, grade, date, id }) {
  const text = `${COURSE.id}|${name}|${grade}|${date}|${id}`;
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return `${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
}

function longDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

function fitText(ctx, text, maxWidth, startSize, font) {
  let size = startSize;
  do {
    ctx.font = `${font.replace('{size}', size)}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 4;
  } while (size > 24);
  return size;
}

export function drawCertificate(canvas, cert, report) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const serif = 'Georgia, "Times New Roman", serif';
  const sans = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';

  ctx.fillStyle = '#FBF7F3';
  ctx.fillRect(0, 0, W, H);
  // Frame in the course palette.
  ctx.fillStyle = '#30525C';
  ctx.fillRect(0, 0, W, 34); ctx.fillRect(0, H - 34, W, 34); ctx.fillRect(0, 0, 34, H); ctx.fillRect(W - 34, 0, 34, H);
  ctx.strokeStyle = '#D6794D';
  ctx.lineWidth = 6;
  roundRect(ctx, 70, 70, W - 140, H - 140, 36);
  ctx.stroke();
  ctx.strokeStyle = '#DCAA89';
  ctx.lineWidth = 2;
  roundRect(ctx, 92, 92, W - 184, H - 184, 26);
  ctx.stroke();

  // Emblem: the course logo, the same artwork as img/favicon.svg (64 by 64 units), drawn 150 pixels wide.
  const logo = 150;
  const s = logo / 64;
  const lx = W / 2 - logo / 2;
  const ly = 250 - logo / 2;
  ctx.fillStyle = '#E08A5E';
  roundRect(ctx, lx, ly, logo, logo, 16 * s);
  ctx.fill();
  ctx.strokeStyle = '#14262B'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pt = (x, y) => [lx + x * s, ly + y * s];
  ctx.beginPath(); ctx.moveTo(...pt(24, 20)); ctx.lineTo(...pt(12, 32)); ctx.lineTo(...pt(24, 44)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(...pt(40, 20)); ctx.lineTo(...pt(52, 32)); ctx.lineTo(...pt(40, 44)); ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#30525C';
  ctx.font = `700 40px ${sans}`;
  ctx.fillText('CERTIFICATE OF COMPLETION', W / 2, 400);

  ctx.fillStyle = '#3A3A3A';
  ctx.font = `italic 40px ${serif}`;
  ctx.fillText('This certifies that', W / 2, 490);

  ctx.fillStyle = '#14262B';
  const size = fitText(ctx, cert.name, W - 400, 120, `700 {size}px ${serif}`);
  ctx.font = `700 ${size}px ${serif}`;
  ctx.fillText(cert.name, W / 2, 640);
  ctx.strokeStyle = '#D6794D'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(W / 2 - 600, 680); ctx.lineTo(W / 2 + 600, 680); ctx.stroke();

  ctx.fillStyle = '#3A3A3A';
  ctx.font = `40px ${serif}`;
  ctx.fillText('has successfully completed', W / 2, 760);
  ctx.fillStyle = '#30525C';
  ctx.font = `700 72px ${serif}`;
  ctx.fillText(COURSE.title, W / 2, 860);
  ctx.fillStyle = '#3A3A3A';
  ctx.font = `34px ${sans}`;
  ctx.fillText(`${MODULES.length} modules of Java 21, from first program to a secured backend API`, W / 2, 925);

  // Results strip.
  const best = report.capstone.best;
  const items = [
    ['Final grade', `${cert.grade}%`],
    ['Capstone tests', best ? `${best.passed} / ${best.total}` : '-'],
    ['Exercises passed', `${report.modules.reduce((a, m) => a + m.tasks.filter((t) => t.passed).length, 0)} / ${report.taskCount}`],
    ['Hints used', String(report.hintsTotal)],
  ];
  const colW = 340;
  const x0 = W / 2 - (colW * items.length) / 2 + colW / 2;
  items.forEach(([label, value], i) => {
    const x = x0 + i * colW;
    ctx.fillStyle = '#C35627';
    ctx.font = `700 60px ${sans}`;
    ctx.fillText(value, x, 1060);
    ctx.fillStyle = '#4A4A4A';
    ctx.font = `28px ${sans}`;
    ctx.fillText(label, x, 1105);
  });

  ctx.font = `30px ${sans}`;
  ctx.fillStyle = '#3A3A3A';
  ctx.textAlign = 'left';
  ctx.fillText(`Issued ${longDate(cert.date)}`, 150, 1250);
  ctx.textAlign = 'right';
  ctx.fillText(`Certificate ID ${cert.id} · Verification code ${cert.code}`, W - 150, 1250);
  ctx.textAlign = 'center';
  ctx.font = `24px ${sans}`;
  ctx.fillStyle = '#5A5A5A';
  ctx.fillText('Verify on the course Results page by entering the name, grade, issue date, certificate ID and code.', W / 2, 1310);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

let jspdfReady = null;
function loadJsPdf() {
  if (!jspdfReady) {
    jspdfReady = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = JSPDF.src;
      s.integrity = JSPDF.integrity;
      s.crossOrigin = 'anonymous';
      s.referrerPolicy = 'no-referrer';
      s.onload = () => resolve(window.jspdf.jsPDF);
      s.onerror = () => { jspdfReady = null; reject(new Error('the PDF library could not be loaded')); };
      document.head.append(s);
    });
  }
  return jspdfReady;
}

// The standard PDF fonts cover Western European characters only.
const latin = (s) => /^[\x20-\x7E -ÿ]*$/.test(s);

export async function downloadPdf(canvas, cert, report) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  doc.setProperties({
    title: `Certificate of Completion: ${COURSE.title}`,
    subject: `${COURSE.title} certificate for ${cert.name}`,
    author: COURSE.title,
    keywords: `certificate, Java, ${cert.id}`,
    creator: COURSE.title,
  });
  doc.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, W, H);
  // Invisible text layer so the certificate can be searched and read aloud.
  doc.setFontSize(12);
  const hidden = [`Certificate of Completion. ${latin(cert.name) ? cert.name : ''} has successfully completed ${COURSE.title}.`,
    `Final grade ${cert.grade} percent. Issued ${cert.date}. Certificate ID ${cert.id}. Verification code ${cert.code}.`];
  hidden.forEach((line, i) => doc.text(line, 40, 40 + i * 14, { renderingMode: 'invisible' }));

  // Page 2: performance summary.
  doc.addPage('a4', 'portrait');
  const pw = doc.internal.pageSize.getWidth();
  let y = 60;
  doc.setTextColor(48, 82, 92);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('Performance summary', 50, y);
  y += 22;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  doc.text(`${COURSE.title}${latin(cert.name) ? ' - ' + cert.name : ''} - certificate ${cert.id}`, 50, y);
  y += 26;
  const best = report.capstone.best;
  const rows = [
    ['Final grade', `${report.grade}% (modules ${report.modulesAvg} x 60%, capstone ${report.capstone.score} x 40%)`],
    ['Capstone', best ? `${best.passed} of ${best.total} hidden tests; ${report.capstone.hints} hint${report.capstone.hints === 1 ? '' : 's'} (-${report.capstone.penalty})` : '-'],
    ['Hints used', String(report.hintsTotal)],
    ['Exercises passed on the first check', `${report.firstTryTasks} of ${report.taskCount}`],
    ['Attempt', String(report.attempt)],
  ];
  rows.forEach(([k, v]) => {
    doc.setFont('helvetica', 'bold'); doc.text(k, 50, y);
    doc.setFont('helvetica', 'normal'); doc.text(v, 260, y);
    y += 18;
  });
  if (best) {
    y += 10;
    doc.setFont('helvetica', 'bold'); doc.text('Capstone test groups', 50, y); y += 18;
    doc.setFont('helvetica', 'normal');
    best.groups.forEach((g) => { doc.text(`${g.title}: ${g.passed} of ${g.total}`, 60, y); y += 16; });
  }
  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.text('Module', 50, y); doc.text('Score', 330, y); doc.text('Hints', 390, y); doc.text('Quiz', 450, y);
  y += 6;
  doc.setDrawColor(214, 121, 77);
  doc.line(50, y, pw - 50, y);
  y += 16;
  doc.setFont('helvetica', 'normal');
  report.modules.forEach((m) => {
    doc.text(`${m.id}. ${MODULES[m.id].short}`, 50, y);
    doc.text(String(m.score), 330, y);
    doc.text(String(m.tasks.reduce((a, t) => a + t.hints, 0)), 390, y);
    doc.text(m.quiz ? `${m.quiz.correct}/${m.quiz.total}` : '-', 450, y);
    y += 16;
  });
  y += 20;
  doc.setFontSize(9);
  doc.setTextColor(90, 90, 90);
  doc.text(doc.splitTextToSize('Scores: each exercise starts at 100 and loses 10, 15 and 25 points for its first, second and third hint. Module score = 70% exercises + 30% quiz. Final grade = 60% modules + 40% capstone. A certificate requires 70% or more.', pw - 100), 50, y);
  const safeName = cert.name.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'learner';
  doc.save(`Java-Zero-to-Backend-Certificate-${safeName}.pdf`);
}

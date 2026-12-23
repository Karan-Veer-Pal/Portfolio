// Builds a clean A4 PDF of a contact-form enquiry. No external packages needed.
// Built-in PDF fonts cover English/Latin text. Other scripts (e.g. Hindi) show as "?"
// in the PDF, while the email body keeps the original text.
(() => {
const WIDTHS = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const WINANSI = { '€':'\x80','…':'\x85','‘':'\x91','’':'\x92','“':'\x93','”':'\x94','•':'\x95','–':'\x96','—':'\x97' };

const encode = v => Array.from(String(v).replace(/₹/g, 'Rs.').replace(/\t/g, ' ').normalize('NFC'))
  .map(c => WINANSI[c] || ((c >= ' ' && c <= '~') || (c >= '\xa0' && c <= '\xff') || c === '\n' ? c : c === '\r' ? '' : '?'))
  .join('');
const measure = (t, size) => Array.from(t).reduce((n, c) => n + (WIDTHS[c.charCodeAt(0) - 32] || 600), 0) * size / 1000;
const escape = t => t.replace(/[\\()]/g, '\\$&');

function wrap(value, size, max) {
  const lines = [];
  for (const paragraph of encode(value).split('\n')) {
    let line = '';
    for (let word of paragraph.split(/ +/)) {
      while (measure(word, size) > max) {           // very long word or link
        let cut = word.length;
        while (cut > 1 && measure(word.slice(0, cut), size) > max) cut--;
        if (line) { lines.push(line); line = ''; }
        lines.push(word.slice(0, cut));
        word = word.slice(cut);
      }
      const next = line ? line + ' ' + word : word;
      if (measure(next, size) > max) { lines.push(line); line = word; } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

function buildPdf(data) {   // returns the PDF as a string of single bytes
  const pages = [];
  let ops, y;
  const text = (t, x, ty, size, font, rgb) => ops.push(`BT /${font} ${size} Tf ${rgb} rg ${x} ${ty} Td (${escape(t)}) Tj ET`);
  const newPage = () => {
    ops = []; pages.push(ops);
    ops.push('0.027 0.043 0.078 rg 0 752 595 90 re f', '0.133 0.827 0.933 rg 0 748 595 4 re f');
    text('New Portfolio Enquiry', 50, 797, 22, 'F2', '1 1 1');
    text(encode('Karan Veer Pal - Data Analyst Portfolio'), 50, 774, 11, 'F1', '0.133 0.827 0.933');
    y = 712;
  };
  const room = need => { if (y - need < 50) newPage(); };
  newPage();
  const fields = [['FULL NAME', data.name], ['EMAIL ADDRESS', data.email], ['PHONE', data.phone], ['SUBJECT', data.subject],
    ['PURPOSE OF CONTACT', data.purpose], ['SUBMITTED ON', data.submitted], ['MESSAGE', data.message]];
  for (const [label, value] of fields) {
    room(40);
    text(label, 50, y, 9, 'F2', '0.03 0.57 0.7'); y -= 18;
    for (const line of wrap(value, 12, 495)) { room(16); text(line, 50, y, 12, 'F1', '0.063 0.1 0.165'); y -= 16; }
    y -= 6;
    room(10); ops.push(`0.86 0.89 0.93 RG 0.7 w 50 ${y} m 545 ${y} l S`); y -= 22;
  }

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    null,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'
  ];
  const kids = [];
  for (const page of pages) {
    const stream = page.join('\n');
    const pageNo = objects.length + 1;
    kids.push(`${pageNo} 0 R`);
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${pageNo + 1} 0 R >>`);
    objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  }
  objects[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((body, i) => { const at = pdf.length; pdf += `${i + 1} 0 obj\n${body}\nendobj\n`; return at; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` + offsets.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return pdf;
}

if (typeof module !== 'undefined' && module.exports) module.exports = data => Buffer.from(buildPdf(data), 'latin1');
else window.buildEnquiryPdf = buildPdf;
})();

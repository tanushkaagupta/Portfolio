/**
 * Builds a clean single-page PDF 1.4 document from portfolio data without external dependencies.
 */
export function buildCvPdf(snapshot) {
  const { profile, skills, experiences, projects, services } = snapshot;

  const lines = [];
  const pushHeading = (text) => {
    lines.push({ text: '', size: 8, bold: false });
    lines.push({ text: text.toUpperCase(), size: 11, bold: true });
    lines.push({ text: '--------------------------------------------------------------------------', size: 9, bold: false });
  };
  const pushWrapped = (text, size = 10, bold = false, maxChars = 84) => {
    const clean = String(text || '').replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const words = clean.split(' ');
    let current = '';
    for (const word of words) {
      if ((current + ' ' + word).trim().length > maxChars) {
        if (current) lines.push({ text: current, size, bold });
        current = word;
      } else {
        current = current ? `${current} ${word}` : word;
      }
    }
    if (current) lines.push({ text: current, size, bold });
  };

  lines.push({ text: profile.name || 'Tanushka Gupta', size: 20, bold: true });
  lines.push({ text: profile.tagline || 'AI Engineer | Full Stack Developer', size: 12, bold: true });
  lines.push({
    text: `${profile.location || 'Vidisha, India'}  |  ${profile.email || ''}  |  ${profile.institution || ''}`,
    size: 9,
    bold: false,
  });

  pushHeading('Professional Summary');
  pushWrapped(profile.about_bio, 10, false, 88);

  pushHeading('Education');
  pushWrapped(`${profile.institution} — B.Tech in ${profile.field_of_study}`, 10, true, 84);
  pushWrapped(`Core Interests: ${profile.core_interests} | Focus: ${profile.professional_focus}`, 9, false, 88);

  pushHeading('Technical Skills');
  pushWrapped(skills.map((s) => s.label).join('  |  '), 10, false, 86);

  pushHeading('Experience');
  for (const exp of experiences) {
    pushWrapped(`${exp.role} — ${exp.organization}${exp.period ? ` (${exp.period})` : ''}`, 10, true, 84);
    pushWrapped(exp.description, 9, false, 88);
  }

  pushHeading('Featured Projects');
  for (const proj of projects) {
    const tagStr = Array.isArray(proj.tags) && proj.tags.length ? ` [${proj.tags.join(', ')}]` : '';
    pushWrapped(`${proj.title}${tagStr}`, 10, true, 84);
    pushWrapped(proj.details || proj.summary, 9, false, 88);
  }

  pushHeading('Services');
  pushWrapped(services.map((s) => s.title).join('  |  '), 9, false, 88);

  const escapePdfText = (str) =>
    str.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

  let contentStream = 'BT\n';
  let y = 760;
  for (const item of lines) {
    if (y < 48) break;
    if (item.text) {
      const font = item.bold ? '/F2' : '/F1';
      contentStream += `${font} ${item.size} Tf\n1 0 0 1 48 ${y} Tm\n(${escapePdfText(item.text)}) Tj\n`;
    }
    y -= item.size + 4;
  }
  contentStream += 'ET\n';

  const streamBytes = Buffer.byteLength(contentStream, 'latin1');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamBytes} >>\nstream\n${contentStream}endstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'latin1');
}

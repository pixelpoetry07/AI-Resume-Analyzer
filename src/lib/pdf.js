import { jsPDF } from 'jspdf';
export function exportReportPdf(r) {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const W = doc.internal.pageSize.getWidth();
    const M = 48;
    let y = 56;
    const line = (txt, size = 11, color = [40, 40, 40], bold = false) => {
        doc.setFont('helvetica', bold ? 'bold' : 'normal');
        doc.setFontSize(size);
        doc.setTextColor(...color);
        const lines = doc.splitTextToSize(txt, W - M * 2);
        lines.forEach((l) => {
            if (y > 780) {
                doc.addPage();
                y = 56;
            }
            doc.text(l, M, y);
            y += size + 6;
        });
    };
    const heading = (txt) => { y += 8; line(txt, 14, [37, 99, 235], true); y += 2; };
    const rule = () => { doc.setDrawColor(225); doc.line(M, y, W - M, y); y += 14; };
    // Header
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, W, 90, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('ResumeIQ — AI Analysis Report', M, 50);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`${r.fileName}  •  Target: ${r.field}  •  ${new Date(r.createdAt).toLocaleString()}`, M, 72);
    y = 120;
    // Scores
    heading('Score Overview');
    line(`Overall Resume Score: ${r.overallScore}/100`, 11, [20, 20, 20], true);
    line(`ATS Compatibility: ${r.atsScore}/100   |   Career Readiness: ${r.careerReadiness}/100   |   Skills Match: ${r.skillsMatch}%`);
    line(r.summary, 10, [90, 90, 90]);
    rule();
    heading('Resume Strength Analysis');
    r.strengths.forEach((s) => line(`• ${s.label}: ${s.score}/100 — ${s.reason}`, 10));
    rule();
    heading('Section Analysis');
    r.sections.forEach((s) => line(`• ${s.label} [${s.status.toUpperCase()}] — ${s.note}`, 10));
    rule();
    heading('Skill Gaps');
    line(`Missing technical: ${r.skillGap.technical.join(', ') || 'None'}`, 10);
    line(`Missing soft skills: ${r.skillGap.soft.join(', ') || 'None'}`, 10);
    rule();
    heading('ATS Keyword Analysis');
    line(`Found (${r.keywords.found.length}): ${r.keywords.found.join(', ') || 'None'}`, 10);
    line(`Missing (${r.keywords.missing.length}): ${r.keywords.missing.join(', ') || 'None'}`, 10);
    rule();
    heading('Grammar & Tone');
    line(`Score: ${r.grammar.score}/100 — Tone: ${r.grammar.tone}`, 10, [20, 20, 20], true);
    r.grammar.issues.forEach((i) => line(`• ${i}`, 10));
    rule();
    heading('Personalized Suggestions');
    r.suggestions.forEach((s) => line(`• [${s.priority.toUpperCase()}] ${s.title}: ${s.detail}`, 10));
    rule();
    heading('Project Evaluation');
    r.projects.forEach((p) => line(`• ${p.name} — Complexity ${p.complexity}, Relevance ${p.relevance}, Tech ${p.techUsage}, Docs ${p.documentation}. ${p.note}`, 10));
    rule();
    heading('Experience & Education');
    line(`Experience: ${r.experienceNote}`, 10);
    line(`Education: ${r.educationNote}`, 10);
    line(`Formatting: ${r.formattingNote}`, 10);
    rule();
    heading('Interview Preparation');
    r.interview.forEach((q) => line(`• [${q.category.toUpperCase()}] ${q.question}  (Tip: ${q.tip})`, 10));
    rule();
    heading('Recommended Certifications & Courses');
    r.certifications.forEach((c) => line(`• ${c}`, 10));
    r.courses.forEach((c) => line(`• ${c.title} — ${c.provider}`, 10));
    rule();
    heading('Learning Roadmap');
    r.roadmap.forEach((p) => line(`• ${p.phase} (${p.weeks}): ${p.focus}`, 10));
    doc.save(`ResumeIQ-${r.fileName.replace(/\.[^.]+$/, '')}.pdf`);
}

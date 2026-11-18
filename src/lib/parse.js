import * as pdfjsLib from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import mammoth from 'mammoth';
pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;
export async function extractText(file) {
    const name = file.name.toLowerCase();
    if (name.endsWith('.pdf')) {
        return extractPdf(file);
    }
    if (name.endsWith('.docx')) {
        return extractDocx(file);
    }
    if (name.endsWith('.doc')) {
        // Legacy .doc — best-effort plain text extraction
        const text = await file.text();
        return text.replace(/[^\x09\x0A\x0D\x20-\x7E]+/g, ' ').replace(/\s+/g, ' ').trim();
    }
    if (name.endsWith('.txt')) {
        return file.text();
    }
    throw new Error('Unsupported file type. Please upload PDF, DOCX, DOC, or TXT.');
}
async function extractPdf(file) {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const strings = content.items.map((item) => ('str' in item ? item.str : '')).join(' ');
        text += strings + '\n';
    }
    return text.replace(/\s+/g, ' ').trim();
}
async function extractDocx(file) {
    const buffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    return result.value.replace(/\s+/g, ' ').trim();
}

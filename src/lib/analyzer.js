import { getField } from './fields';
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
function has(text, terms) {
    return terms.some((t) => text.includes(t));
}
function countMatches(text, terms) {
    return terms.filter((t) => text.includes(t.toLowerCase()));
}
const SOFT_WORDS = ['communication', 'teamwork', 'leadership', 'problem solving', 'adaptability',
    'creativity', 'collaboration', 'time management', 'critical thinking', 'organization', 'empathy'];
const ACTION_VERBS = ['led', 'built', 'developed', 'designed', 'implemented', 'created', 'managed',
    'improved', 'increased', 'reduced', 'launched', 'optimized', 'architected', 'delivered', 'automated',
    'analyzed', 'engineered', 'spearheaded', 'streamlined', 'achieved'];
const FILLER_WORDS = ['hardworking', 'team player', 'go-getter', 'detail-oriented', 'responsible for',
    'duties included', 'synergy', 'think outside the box', 'self-motivated', 'results-driven'];
const PASSIVE_HINTS = [' was ', ' were ', ' been ', ' is responsible', ' are responsible'];
export function analyzeResume(opts) {
    const raw = opts.text || '';
    const text = raw.toLowerCase();
    const words = raw.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const field = getField(opts.fieldId);
    const fieldLabel = field?.label || opts.customField || 'General';
    const cf = field || buildGenericField(opts.customField || 'General');
    // ---------- Section detection ----------
    const sectionDefs = [
        { key: 'contact', label: 'Contact Info', terms: ['@', 'phone', 'email', 'mobile', '+'], weight: 1 },
        { key: 'summary', label: 'Summary / Objective', terms: ['summary', 'objective', 'profile', 'about me'], weight: 1 },
        { key: 'skills', label: 'Skills', terms: ['skills', 'technologies', 'technical skills', 'tech stack'], weight: 1.5 },
        { key: 'projects', label: 'Projects', terms: ['project', 'projects'], weight: 1.5 },
        { key: 'experience', label: 'Experience', terms: ['experience', 'employment', 'work history', 'internship'], weight: 1.5 },
        { key: 'education', label: 'Education', terms: ['education', 'b.sc', 'bachelor', 'university', 'college', 'degree'], weight: 1.2 },
        { key: 'certifications', label: 'Certifications', terms: ['certification', 'certificate', 'certified'], weight: 0.8 },
        { key: 'achievements', label: 'Achievements', terms: ['achievement', 'award', 'honor', 'recognition', 'winner'], weight: 0.7 },
        { key: 'github', label: 'GitHub', terms: ['github.com', 'github'], weight: 0.8 },
        { key: 'linkedin', label: 'LinkedIn', terms: ['linkedin.com', 'linkedin'], weight: 0.8 },
        { key: 'portfolio', label: 'Portfolio', terms: ['portfolio', '.dev', '.io', 'website'], weight: 0.6 },
        { key: 'languages', label: 'Languages', terms: ['languages', 'fluent', 'native speaker'], weight: 0.4 },
    ];
    const sections = sectionDefs.map((s) => {
        const present = has(text, s.terms);
        if (!present) {
            return { key: s.key, label: s.label, status: 'missing', note: missingNote(s.key) };
        }
        // present but maybe weak
        const weak = isWeakSection(s.key, text, raw);
        return {
            key: s.key,
            label: s.label,
            status: weak ? 'improve' : 'present',
            note: weak ? improveNote(s.key) : presentNote(s.key),
        };
    });
    // ---------- Keyword / ATS ----------
    const foundKeywords = countMatches(text, cf.atsKeywords);
    const missingKeywords = cf.atsKeywords.filter((k) => !text.includes(k));
    const keywords = { found: foundKeywords, missing: missingKeywords };
    // ---------- Skills match ----------
    const matchedTech = countMatches(text, cf.technical);
    const missingTech = cf.technical.filter((t) => !text.includes(t));
    const matchedSoft = countMatches(text, [...cf.soft, ...SOFT_WORDS]);
    const missingSoft = cf.soft.filter((s) => !text.includes(s));
    const skillGap = {
        technical: missingTech,
        soft: missingSoft,
        matched: [...new Set([...matchedTech, ...matchedSoft])],
    };
    const skillsMatch = Math.round((matchedTech.length / Math.max(cf.technical.length, 1)) * 100);
    // ---------- Strength metrics ----------
    const actionVerbCount = countMatches(text, ACTION_VERBS).length;
    const quantified = (raw.match(/\b\d+%|\b\d{2,}\b|\$\d+/g) || []).length;
    const bulletCount = (raw.match(/[•▪►\-‣]/g) || []).length;
    const formatting = clamp(45 + Math.min(bulletCount, 25) * 1.2 + (wordCount > 250 && wordCount < 850 ? 20 : 0));
    const readability = clamp(40 + (wordCount > 200 ? 20 : 0) + (bulletCount > 6 ? 20 : 0) + (avgSentenceLen(raw) < 22 ? 15 : 0));
    const professionalism = clamp(50 + actionVerbCount * 3 - countMatches(text, FILLER_WORDS).length * 6 + (quantified > 3 ? 15 : 0));
    const keywordScore = clamp(Math.round((foundKeywords.length / Math.max(cf.atsKeywords.length, 1)) * 100));
    const projectsScore = clamp(has(text, ['project']) ? 55 + (countMatches(text, cf.technical).length * 4) : 25);
    const educationScore = clamp(has(text, ['education', 'bachelor', 'degree', 'university']) ? 80 : 30);
    const experienceScore = clamp(has(text, ['experience', 'internship', 'intern']) ? 55 + actionVerbCount * 2 : 30);
    const strengths = [
        { key: 'formatting', label: 'Formatting & Layout', score: formatting, reason: reasonFormatting(formatting, bulletCount, wordCount) },
        { key: 'readability', label: 'Readability', score: readability, reason: reasonReadability(readability, raw) },
        { key: 'professionalism', label: 'Professionalism', score: professionalism, reason: reasonProfessionalism(professionalism, actionVerbCount, countMatches(text, FILLER_WORDS)) },
        { key: 'keywords', label: 'Keyword Optimization', score: keywordScore, reason: `Found ${foundKeywords.length}/${cf.atsKeywords.length} field-specific ATS keywords. ${keywordScore < 60 ? 'Several high-value terms are missing which lowers ATS ranking.' : 'Good keyword coverage for ATS matching.'}` },
        { key: 'projects', label: 'Projects', score: projectsScore, reason: reasonProjects(projectsScore, text) },
        { key: 'education', label: 'Education', score: educationScore, reason: educationScore > 60 ? 'Education section is clearly present and well structured.' : 'Education details are missing or hard to detect — add degree, institution, and year.' },
        { key: 'experience', label: 'Experience', score: experienceScore, reason: reasonExperience(experienceScore, actionVerbCount, text) },
    ];
    // ---------- Grammar / tone ----------
    const passiveCount = PASSIVE_HINTS.reduce((n, p) => n + (text.split(p).length - 1), 0);
    const fillerCount = countMatches(text, FILLER_WORDS).length;
    const grammarScore = clamp(85 - passiveCount * 3 - fillerCount * 5 + (actionVerbCount > 5 ? 8 : 0));
    const grammar = {
        score: grammarScore,
        tone: actionVerbCount > 6 ? 'Confident & action-oriented' : passiveCount > 4 ? 'Passive — needs stronger verbs' : 'Neutral / professional',
        passiveCount,
        fillerCount,
        issues: buildGrammarIssues(raw, text, passiveCount, fillerCount, quantified),
    };
    // ---------- Projects evaluation ----------
    const projects = evaluateProjects(raw, text, cf);
    // ---------- Scores ----------
    const sectionScore = Math.round((sections.filter((s) => s.status === 'present').length / sections.length) * 100);
    const atsScore = clamp(Math.round(keywordScore * 0.5 + formatting * 0.25 + sectionScore * 0.25));
    const overallScore = clamp(Math.round(formatting * 0.12 + readability * 0.1 + professionalism * 0.15 + keywordScore * 0.18 +
        skillsMatch * 0.15 + projectsScore * 0.12 + experienceScore * 0.1 + educationScore * 0.08));
    const careerReadiness = clamp(Math.round(skillsMatch * 0.4 + projectsScore * 0.25 + experienceScore * 0.2 + (sections.find(s => s.key === 'certifications')?.status === 'present' ? 100 : 40) * 0.15));
    // ---------- Suggestions ----------
    const suggestions = buildSuggestions({
        sections, missingKeywords, missingTech, missingSoft, quantified, actionVerbCount,
        fillerCount, wordCount, bulletCount, fieldLabel, projects, atsScore,
    });
    // ---------- Interview prep ----------
    const interview = buildInterview(cf, text, projects);
    // ---------- Roadmap ----------
    const roadmap = buildRoadmap(cf, missingTech);
    return {
        id: uid(),
        userId: opts.userId,
        fileName: opts.fileName,
        field: fieldLabel,
        createdAt: Date.now(),
        wordCount,
        overallScore,
        atsScore,
        careerReadiness,
        skillsMatch,
        strengths,
        sections,
        skillGap,
        keywords,
        suggestions,
        grammar,
        projects,
        interview,
        certifications: cf.certifications,
        courses: cf.courses,
        roadmap,
        experienceNote: buildExperienceNote(experienceScore, actionVerbCount, quantified, fieldLabel),
        educationNote: buildEducationNote(educationScore, text),
        formattingNote: buildFormattingNote(formatting, bulletCount, wordCount),
        summary: buildSummary(overallScore, atsScore, fieldLabel, skillsMatch, missingTech.slice(0, 3)),
    };
}
// ---------------- helpers ----------------
function clamp(n) { return Math.max(0, Math.min(100, Math.round(n))); }
function avgSentenceLen(raw) {
    const sentences = raw.split(/[.!?]+/).filter((s) => s.trim().length > 0);
    if (!sentences.length)
        return 0;
    return raw.split(/\s+/).length / sentences.length;
}
function buildGenericField(label) {
    return {
        id: 'custom', label, icon: '🎯',
        technical: ['communication', 'project management', 'ms office', 'data analysis', 'research', 'reporting', 'presentation', 'documentation'],
        soft: ['communication', 'teamwork', 'leadership', 'problem solving', 'adaptability'],
        atsKeywords: ['experience', 'skills', 'project', 'team', 'management', 'results', 'analysis', 'communication'],
        certifications: ['Relevant industry certification', 'Professional development course', 'Online specialization in your field'],
        courses: [
            { title: 'Career Development Specialization', provider: 'Coursera' },
            { title: 'Professional Skills Bootcamp', provider: 'Udemy' },
            { title: 'Industry-specific training', provider: 'LinkedIn Learning' },
        ],
    };
}
function isWeakSection(key, text, raw) {
    switch (key) {
        case 'summary': return raw.length < 600;
        case 'skills': return (raw.match(/[,•]/g) || []).length < 4;
        case 'projects': return !/(built|developed|created|implemented|designed)/.test(text);
        case 'experience': return !/\b(20\d{2})\b/.test(raw);
        case 'achievements': return !/\b\d+/.test(raw);
        default: return false;
    }
}
const missingNotes = {
    contact: 'No email/phone detected. Recruiters cannot reach you — add professional contact details at the top.',
    summary: 'No professional summary found. A 2–3 line summary helps recruiters grasp your value in 6 seconds.',
    skills: 'No dedicated skills section. ATS systems scan this heavily — add a categorized skills list.',
    projects: 'No projects detected. Projects demonstrate applied ability, especially for early-career candidates.',
    experience: 'No experience/internship section detected. Add internships, freelance, or relevant roles.',
    education: 'Education section missing. Add your degree, institution, and graduation year.',
    certifications: 'No certifications listed. Relevant certs boost credibility and ATS matching.',
    achievements: 'No achievements/awards found. Quantified wins set you apart from other candidates.',
    github: 'No GitHub link found. Technical roles strongly value a visible code portfolio.',
    linkedin: 'No LinkedIn profile found. 87% of recruiters check LinkedIn — add your URL.',
    portfolio: 'No portfolio/website link. A portfolio showcases work beyond the resume.',
    languages: 'No languages listed. Optional, but useful for many roles.',
};
const presentNotes = {
    contact: 'Contact details detected — clearly reachable.',
    summary: 'Professional summary present and reasonably detailed.',
    skills: 'Skills section detected with a good variety of terms.',
    projects: 'Projects present with action-oriented descriptions.',
    experience: 'Experience section detected with dates and detail.',
    education: 'Education clearly listed.',
    certifications: 'Certifications present — adds credibility.',
    achievements: 'Achievements present with measurable impact.',
    github: 'GitHub profile linked — great for technical roles.',
    linkedin: 'LinkedIn profile linked.',
    portfolio: 'Portfolio/website linked.',
    languages: 'Languages listed.',
};
const improveNotes = {
    summary: 'Summary is too short. Expand to 3–4 lines highlighting role, strengths, and goals.',
    skills: 'Skills list is sparse. Group into categories (Languages, Frameworks, Tools) and add depth.',
    projects: 'Projects lack strong action verbs. Describe what you built, the tech used, and the outcome.',
    experience: 'Experience lacks dates. Add timeframes and quantified achievements.',
    achievements: 'Achievements aren’t quantified. Add numbers (e.g., "improved X by 30%").',
};
const missingNote = (k) => missingNotes[k] || 'Section not detected — consider adding it.';
const presentNote = (k) => presentNotes[k] || 'Section present.';
const improveNote = (k) => improveNotes[k] || 'Section present but could be strengthened.';
function reasonFormatting(score, bullets, words) {
    const parts = [];
    parts.push(bullets > 6 ? `${bullets} bullet points detected — good scannability.` : 'Few bullet points — use bullets instead of long paragraphs.');
    parts.push(words < 250 ? 'Resume is quite short; aim for 350–650 words.' : words > 850 ? 'Resume is long; trim to 1–2 pages.' : 'Length is in the ideal range.');
    return parts.join(' ');
}
function reasonReadability(score, raw) {
    const avg = avgSentenceLen(raw);
    return `Average sentence length ≈ ${Math.round(avg)} words. ${avg > 22 ? 'Sentences are long — break them up for skim-reading.' : 'Sentences are concise and easy to scan.'}`;
}
function reasonProfessionalism(score, verbs, fillers) {
    let s = `${verbs} strong action verbs detected. `;
    s += fillers.length ? `Avoid clichés like "${fillers.slice(0, 2).join('", "')}".` : 'No clichéd filler phrases — professional tone maintained.';
    return s;
}
function reasonProjects(score, text) {
    if (!text.includes('project'))
        return 'No projects found — add 2–3 relevant projects with measurable outcomes.';
    return score > 65 ? 'Projects show good technical depth and relevance.' : 'Projects detected but lack technology details and impact metrics.';
}
function reasonExperience(score, verbs, text) {
    if (!/(experience|intern)/.test(text))
        return 'No professional experience detected — include internships or freelance work.';
    return score > 60 ? 'Experience is described with strong, action-driven language.' : 'Experience descriptions are weak — start bullets with action verbs and add results.';
}
function buildGrammarIssues(raw, text, passive, filler, quantified) {
    const issues = [];
    if (passive > 3)
        issues.push(`Detected ~${passive} passive constructions. Use active voice ("Led" not "was responsible for").`);
    if (filler > 0)
        issues.push(`Contains ${filler} cliché filler phrase(s) that recruiters ignore.`);
    if (quantified < 3)
        issues.push('Very few quantified achievements. Add metrics (%, $, time saved) to show impact.');
    if (/\bi\b/.test(text))
        issues.push('Avoid first-person pronouns ("I", "my") — resumes use implied subject.');
    if (!/[•\-]/.test(raw))
        issues.push('No bullet formatting detected — convert dense text to bullets.');
    if (/(  )/.test(raw))
        issues.push('Inconsistent spacing detected — clean up double spaces.');
    if (!issues.length)
        issues.push('No major grammar/style issues detected. Writing is clean and professional.');
    return issues;
}
function evaluateProjects(raw, text, cf) {
    // Extract candidate project lines
    const segments = raw.split(/[\n•▪\-‣]/).map((s) => s.trim()).filter((s) => s.length > 15);
    const projLines = segments.filter((s) => /(built|developed|created|designed|implemented|application|website|system|model|project|app|platform)/i.test(s)).slice(0, 4);
    if (!projLines.length) {
        return [{ name: 'No clearly described project', complexity: 20, relevance: 20, techUsage: 15, documentation: 20, note: 'No detailed project descriptions found. Add 2–3 projects with problem, approach, tech stack, and result.' }];
    }
    return projLines.map((line, i) => {
        const lower = line.toLowerCase();
        const techHits = countMatches(lower, cf.technical).length;
        const complexity = clamp(40 + (lower.length > 90 ? 20 : 0) + techHits * 8);
        const relevance = clamp(35 + techHits * 12);
        const techUsage = clamp(30 + techHits * 14);
        const documentation = clamp(lower.length > 120 ? 70 : 45);
        return {
            name: line.slice(0, 60) + (line.length > 60 ? '…' : ''),
            complexity, relevance, techUsage, documentation,
            note: techHits > 1
                ? `Good use of ${techHits} field-relevant technologies. ${documentation < 60 ? 'Add more detail on your specific contribution.' : 'Well documented.'}`
                : `Project ${i + 1} lacks field-relevant tech keywords — clarify the stack and your role.`,
        };
    });
}
function buildSuggestions(ctx) {
    const out = [];
    const missingSections = ctx.sections.filter((s) => s.status === 'missing');
    missingSections.slice(0, 4).forEach((s) => {
        out.push({ title: `Add a ${s.label} section`, detail: s.note, priority: ['contact', 'skills', 'experience', 'education'].includes(s.key) ? 'high' : 'medium' });
    });
    if (ctx.quantified < 3)
        out.push({ title: 'Quantify your achievements', detail: 'Add metrics to at least 3 bullet points — e.g., "reduced load time by 40%", "managed 5-person team". Numbers triple recruiter engagement.', priority: 'high' });
    if (ctx.actionVerbCount < 5)
        out.push({ title: 'Start bullets with action verbs', detail: 'Begin each bullet with strong verbs like Built, Led, Optimized, Designed instead of "Responsible for".', priority: 'high' });
    if (ctx.missingKeywords.length > 4)
        out.push({ title: 'Improve ATS keyword coverage', detail: `Naturally weave in missing ${ctx.fieldLabel} keywords such as ${ctx.missingKeywords.slice(0, 5).join(', ')}.`, priority: ctx.atsScore < 60 ? 'high' : 'medium' });
    if (ctx.missingTech.length)
        out.push({ title: 'Close technical skill gaps', detail: `For ${ctx.fieldLabel}, recruiters expect ${ctx.missingTech.slice(0, 5).join(', ')}. Add (and learn) the ones you can credibly claim.`, priority: 'high' });
    if (ctx.missingSoft.length)
        out.push({ title: 'Highlight soft skills in context', detail: `Show soft skills like ${ctx.missingSoft.slice(0, 3).join(', ')} through achievements, not just a list.`, priority: 'low' });
    if (ctx.fillerCount > 0)
        out.push({ title: 'Remove cliché phrases', detail: 'Cut buzzwords like "hardworking" and "team player" — replace with evidence of impact.', priority: 'medium' });
    if (ctx.bulletCount < 6)
        out.push({ title: 'Use bullet formatting', detail: 'Convert dense paragraphs into concise bullets for ATS parsing and faster reading.', priority: 'medium' });
    if (ctx.wordCount > 850)
        out.push({ title: 'Trim resume length', detail: 'Your resume is long. Keep it to 1 page (students) or 2 pages max by removing dated or irrelevant content.', priority: 'medium' });
    out.push({ title: 'Tailor for each application', detail: `Mirror the exact wording of each ${ctx.fieldLabel} job description to boost ATS match rates.`, priority: 'low' });
    return out;
}
function buildInterview(cf, text, projects) {
    const tech = cf.technical;
    const q = [];
    q.push({ category: 'technical', question: `Explain a core concept in ${cf.label.toLowerCase()} — for example ${tech[0]} and ${tech[1]}. How have you applied them?`, tip: 'Use the STAR method and reference a real project.' });
    q.push({ category: 'technical', question: `Walk me through the architecture of your project "${projects[0]?.name.replace('…', '') || 'your main project'}". What trade-offs did you make?`, tip: 'Show decision-making, not just what you built.' });
    q.push({ category: 'technical', question: `How would you approach learning ${tech[tech.length - 1]} if a project required it next week?`, tip: 'Demonstrate a structured, fast-learning mindset.' });
    q.push({ category: 'technical', question: `What's a common mistake people make with ${tech[2]} and how do you avoid it?`, tip: 'Depth here separates juniors from strong candidates.' });
    q.push({ category: 'hr', question: 'Why are you interested in this role and our company specifically?', tip: 'Research the company; connect their mission to your goals.' });
    q.push({ category: 'hr', question: 'Where do you see yourself in 3–5 years?', tip: 'Show ambition aligned with the role’s growth path.' });
    q.push({ category: 'hr', question: 'What are your salary expectations?', tip: 'Research market range; give a confident range, not a single number.' });
    q.push({ category: 'behavioral', question: 'Tell me about a time you faced a difficult bug/problem and how you solved it.', tip: 'STAR: Situation, Task, Action, Result — emphasize the Result.' });
    q.push({ category: 'behavioral', question: 'Describe a conflict in a team and how you handled it.', tip: 'Focus on communication and outcome, not blame.' });
    q.push({ category: 'behavioral', question: 'Give an example of when you had to learn something quickly under pressure.', tip: 'Show adaptability and resourcefulness.' });
    return q;
}
function buildRoadmap(cf, missingTech) {
    const gaps = missingTech.length ? missingTech : cf.technical.slice(0, 6);
    return [
        { phase: 'Phase 1 · Foundations', weeks: 'Weeks 1–3', focus: `Master the fundamentals: ${gaps.slice(0, 2).join(', ') || cf.technical[0]}.`, resources: [cf.courses[0]?.title || 'Foundational course', 'Official documentation', 'YouTube crash courses'] },
        { phase: 'Phase 2 · Core Skills', weeks: 'Weeks 4–7', focus: `Build depth in ${gaps.slice(2, 4).join(', ') || cf.technical[1]} through guided practice.`, resources: [cf.courses[1]?.title || 'Intermediate specialization', 'Hands-on labs / Kaggle / LeetCode', 'Build 1 mini-project'] },
        { phase: 'Phase 3 · Applied Projects', weeks: 'Weeks 8–11', focus: 'Build 2 portfolio-grade projects that use the new skills end-to-end.', resources: ['GitHub portfolio', 'Open-source contribution', 'Write a project README + case study'] },
        { phase: 'Phase 4 · Certify & Apply', weeks: 'Weeks 12+', focus: `Earn a recognized certification and start applying with a tailored resume.`, resources: [cf.certifications[0] || 'Industry certification', 'Mock interviews', 'Network on LinkedIn'] },
    ];
}
function buildExperienceNote(score, verbs, quantified, field) {
    if (score < 40)
        return `Limited professional experience detected. As an early-career ${field} candidate, lean on internships, freelance work, and academic projects framed with action verbs and results.`;
    if (quantified < 2)
        return `Experience is present but lacks measurable impact. Quantify outcomes (e.g., "automated reporting saving 5 hrs/week") to dramatically strengthen your candidacy.`;
    return `Experience section is solid with ${verbs} action verbs. Keep emphasizing outcomes over responsibilities and tailor bullets to the ${field} role.`;
}
function buildEducationNote(score, text) {
    if (score < 50)
        return 'Education details are missing or unclear. Add degree, institution, graduation year, and relevant coursework or GPA (if strong).';
    if (!/(gpa|cgpa|coursework)/.test(text))
        return 'Education is present. Consider adding relevant coursework, GPA (if 3.5+), or academic honors to add weight.';
    return 'Education section is well structured with supporting academic details.';
}
function buildFormattingNote(score, bullets, words) {
    const tips = [];
    tips.push(bullets < 6 ? 'Use consistent bullet points throughout.' : 'Bullet usage is good.');
    tips.push(words > 850 ? 'Reduce length to 1–2 pages.' : words < 250 ? 'Add more substance — resume is short.' : 'Length is ATS-friendly.');
    tips.push('Use a single clean, ATS-safe font (Calibri, Arial, or Georgia at 10–12pt), avoid tables/columns/images that ATS parsers struggle with, and keep consistent spacing.');
    return tips.join(' ');
}
function buildSummary(overall, ats, field, skills, topGaps) {
    const band = overall >= 80 ? 'strong' : overall >= 60 ? 'competitive but improvable' : overall >= 40 ? 'developing' : 'early-stage';
    return `Your resume scores ${overall}/100 overall and ${ats}/100 on ATS compatibility for a ${field} role, placing it in the "${band}" range. Skills match is ${skills}%. ${topGaps.length ? `The biggest opportunity is closing skill gaps around ${topGaps.join(', ')} and improving keyword coverage.` : 'Focus on quantifying achievements and tightening formatting to push into the top tier.'} Every score below explains the "why" so you know exactly what to fix.`;
}

import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

interface PdfQuestion {
    questionText: string;
    questionType: 'QCM' | 'OPEN_ENDED';
    options: string[];
    correctOption: number;
    order: number;
}

interface PdfAnswers {
    [questionId: string]: number | string; // number for QCM index, string for open-ended text
}

interface GeneratePdfParams {
    title: string;
    studentName: string;
    studentEmail: string;
    testType: 'QUIZ' | 'PLACEMENT';
    language?: string;
    questions: (PdfQuestion & { id: number })[];
    answers: PdfAnswers;
    qcmScore: number;
    totalQcmQuestions: number;
    date: Date;
}

/**
 * Generates a PDF report with questions and student answers.
 * Returns the relative URL path to the generated file.
 */
export const generateSubmissionPdf = async (params: GeneratePdfParams): Promise<string> => {
    const {
        title,
        studentName,
        studentEmail,
        testType,
        language,
        questions,
        answers,
        qcmScore,
        totalQcmQuestions,
        date,
    } = params;

    const uploadsDir = path.resolve(__dirname, '../../uploads/reports');
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filename = `report-${testType.toLowerCase()}-${Date.now()}-${Math.round(Math.random() * 1e6)}.pdf`;
    const filePath = path.join(uploadsDir, filename);

    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({
            size: 'A4',
            margins: { top: 50, bottom: 50, left: 50, right: 50 },
        });

        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // ── Header ──
        doc
            .fontSize(22)
            .font('Helvetica-Bold')
            .text('EduPlus Academy', { align: 'center' })
            .moveDown(0.3);

        doc
            .fontSize(11)
            .font('Helvetica')
            .fillColor('#666666')
            .text(testType === 'PLACEMENT' ? 'Rapport — Test de Niveau' : 'Rapport — Examen', { align: 'center' })
            .moveDown(1);

        // ── Line separator ──
        doc
            .moveTo(50, doc.y)
            .lineTo(545, doc.y)
            .strokeColor('#CCCCCC')
            .stroke()
            .moveDown(0.8);

        // ── Student info ──
        doc.fillColor('#000000').fontSize(11).font('Helvetica-Bold');
        doc.text(`Étudiant : `, { continued: true }).font('Helvetica').text(studentName);
        doc.font('Helvetica-Bold').text(`Email : `, { continued: true }).font('Helvetica').text(studentEmail);
        doc.font('Helvetica-Bold').text(`Épreuve : `, { continued: true }).font('Helvetica').text(title);
        if (language) {
            doc.font('Helvetica-Bold').text(`Langue : `, { continued: true }).font('Helvetica').text(language);
        }
        doc.font('Helvetica-Bold').text(`Date : `, { continued: true }).font('Helvetica').text(date.toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' }));
        doc.moveDown(0.5);

        // ── QCM auto-score summary ──
        const qcmPct = totalQcmQuestions > 0 ? Math.round((qcmScore / totalQcmQuestions) * 100) : 0;
        doc.font('Helvetica-Bold').text(`Score QCM automatique : ${qcmScore}/${totalQcmQuestions} (${qcmPct}%)`);

        const openEndedCount = questions.filter(q => q.questionType === 'OPEN_ENDED').length;
        if (openEndedCount > 0) {
            doc.font('Helvetica-Bold').fillColor('#CC6600').text(`${openEndedCount} question(s) ouverte(s) en attente de correction manuelle`);
        }
        doc.fillColor('#000000').moveDown(1);

        // ── Separator ──
        doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#CCCCCC').stroke().moveDown(0.8);

        // ── Questions & Answers ──
        questions.forEach((q, idx) => {
            // Check if we need a new page
            if (doc.y > 680) {
                doc.addPage();
            }

            const answer = answers[q.id.toString()];

            // Question header
            doc
                .fontSize(11)
                .font('Helvetica-Bold')
                .fillColor('#333333')
                .text(`Question ${idx + 1} — ${q.questionType === 'QCM' ? 'QCM' : 'Réponse ouverte'}`, {
                    underline: true,
                });

            doc
                .fontSize(10)
                .font('Helvetica')
                .fillColor('#000000')
                .text(q.questionText)
                .moveDown(0.3);

            if (q.questionType === 'QCM') {
                // Show options with student's choice highlighted
                q.options.forEach((opt, optIdx) => {
                    const isSelected = answer === optIdx;
                    const isCorrect = optIdx === q.correctOption;
                    let marker = '[ ]';
                    let statusText = '';
                    let color = '#64748b'; // text-subtle

                    if (isSelected && isCorrect) {
                        marker = '[X]';
                        statusText = '  (Correct)';
                        color = '#10b981'; // emerald-500
                    } else if (isSelected && !isCorrect) {
                        marker = '[X]';
                        statusText = '  (Incorrect)';
                        color = '#ef4444'; // red-500
                    } else if (isCorrect) {
                        marker = '[ ]';
                        statusText = '  (Réponse attendue)';
                        color = '#10b981'; // emerald-500
                    } else if (isSelected) {
                        marker = '[X]';
                        color = '#3b82f6'; // blue-500
                    }

                    doc
                        .fontSize(9)
                        .fillColor(color)
                        .font(isSelected ? 'Helvetica-Bold' : 'Helvetica')
                        .text(`    ${marker} ${opt}${statusText}`);
                });
            } else {
                // Open-ended: show student's text response
                const textAnswer = typeof answer === 'string' ? answer : '(Aucune réponse)';
                doc
                    .fontSize(10)
                    .font('Helvetica-Oblique')
                    .fillColor('#333333')
                    .text(`Réponse de l'étudiant :`)
                    .font('Helvetica')
                    .fillColor('#000000')
                    .text(textAnswer || '(Aucune réponse)', {
                        indent: 10,
                    });

                // Grading placeholder
                doc.moveDown(0.3);
                doc
                    .fontSize(9)
                    .font('Helvetica-Bold')
                    .fillColor('#888888')
                    .text('Note attribuée : _______ / 10     Commentaire : ___________________________________');
            }

            doc.fillColor('#000000').moveDown(0.8);
        });

        // ── Footer section for reviewer ──
        if (openEndedCount > 0) {
            if (doc.y > 600) doc.addPage();

            doc.moveDown(1);
            doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#CCCCCC').stroke().moveDown(0.8);

            doc.fontSize(12).font('Helvetica-Bold').fillColor('#000000').text('Espace de correction', { align: 'center' });
            doc.moveDown(0.5);
            doc.fontSize(10).font('Helvetica').text('Score final (QCM + Questions ouvertes) : _______ / _______');
            doc.text('Niveau attribué (si test de placement) : _______');
            doc.moveDown(0.5);
            doc.text('Commentaires du correcteur :');
            doc.moveDown(0.3);
            doc.text('____________________________________________________________________________');
            doc.text('____________________________________________________________________________');
            doc.text('____________________________________________________________________________');
            doc.moveDown(1);
            doc.text('Signature du correcteur : _________________________    Date : _______________');
        }

        doc.end();

        stream.on('finish', () => {
            resolve(`/uploads/reports/${filename}`);
        });

        stream.on('error', (err) => {
            reject(err);
        });
    });
};

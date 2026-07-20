import Resume from '../models/Resume.js';
import { extractTextFromPDF } from '../services/pdfParser.js';
import { chunkText, generateEmbeddings } from '../services/embeddings.js';

export async function uploadResume(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded — please attach a PDF' });
    }

    let rawText;
    try {
      rawText = await extractTextFromPDF(req.file.buffer);
    } catch (parseErr) {
      return res.status(422).json({ success: false, message: 'Could not parse PDF — ensure it contains selectable text (not a scanned image)' });
    }

    if (!rawText || rawText.trim().length < 50) {
      return res.status(422).json({ success: false, message: 'PDF appears to be empty or contains too little text to process' });
    }

    const chunkTexts = chunkText(rawText);

    let chunks;
    try {
      chunks = await generateEmbeddings(chunkTexts);
    } catch (embedErr) {
      console.error('[uploadResume] Embedding failed:', embedErr.message);
      return res.status(503).json({ success: false, message: 'AI embedding service unavailable — please try again in a moment' });
    }

    const resume = await Resume.findOneAndUpdate(
      { userId: req.user.id },
      {
        userId:   req.user.id,
        rawText,
        fileName: req.file.originalname,
        chunks,
      },
      { upsert: true, new: true, runValidators: true }
    );

    return res.status(200).json({
      success:    true,
      resumeId:   resume._id,
      chunkCount: chunks.length,
      fileName:   resume.fileName,
      updatedAt:  resume.updatedAt,
    });
  } catch (err) {
    console.error('[uploadResume error]', err.message);
    return res.status(500).json({ success: false, message: 'Resume upload failed — please try again' });
  }
}

export async function getResume(req, res) {
  try {
    // Only return metadata — avoid transmitting heavy rawText or embeddings to client
    const resume = await Resume.findOne(
      { userId: req.user.id },
      { fileName: 1, updatedAt: 1 }
    ).lean();

    if (!resume) {
      return res.json({ success: true, resume: null });
    }

    const full = await Resume.findOne({ userId: req.user.id }, { chunks: 1 }).lean();
    return res.json({
      success: true,
      resume: {
        resumeId:   resume._id,
        fileName:   resume.fileName,
        chunkCount: full?.chunks?.length ?? 0,
        updatedAt:  resume.updatedAt,
      },
    });
  } catch (err) {
    console.error('[getResume error]', err.message);
    return res.status(500).json({ success: false, message: 'Could not fetch resume status' });
  }
}

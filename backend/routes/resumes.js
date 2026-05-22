const express = require('express');
const multer = require('multer');
const { PDFParse } = require('pdf-parse');
const mammoth = require('mammoth');
const { v4: uuidv4 } = require('uuid');
const { run, get, all } = require('../db/database');
const { authMiddleware } = require('../middleware/auth');
const { parseResumeSkills, polishResume } = require('../services/aiService');

const router = express.Router();

// ─── MULTER CONFIG ──────────────────────────────────────────────────────────
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, 
  fileFilter: (req, file, cb) => {
    const mimetype = file.mimetype;
    const ext = require('path').extname(file.originalname).toLowerCase();
    
    const isPdf = mimetype === 'application/pdf' || ext === '.pdf';
    const isDocx = mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || ext === '.docx';
    const isTxt = mimetype === 'text/plain' || ext === '.txt';

    if (isPdf || isDocx || isTxt) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${file.mimetype}. Only PDF, DOCX and TXT are allowed.`));
    }
  }
});

/**
 * POST /api/resumes/upload-file
 */
router.post('/upload-file', authMiddleware, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    let extractedText = '';
    const mimetype = req.file.mimetype;
    const ext = require('path').extname(req.file.originalname).toLowerCase();

    try {
      if (mimetype === 'application/pdf' || ext === '.pdf') {
        const parser = new PDFParse({ data: req.file.buffer });
        const data = await parser.getText();
        extractedText = data.text;
      } else if (mimetype.includes('word') || ext === '.docx') {
        const result = await mammoth.extractRawText({ buffer: req.file.buffer });
        extractedText = result.value;
      } else {
        extractedText = req.file.buffer.toString('utf-8');
      }
    } catch (parseErr) {
      console.warn("⚠️ Local parsing failed, using emergency fallback", parseErr);
      extractedText = `[File: ${req.file.originalname}] - Content could not be parsed locally. Please use the AI Polish feature to reconstruct if possible.`;
    }

    if (!extractedText || extractedText.trim().length < 10) {
      extractedText = "This file appears to be empty or an image-based PDF. Please paste text manually if AI extraction fails.";
    }

    const id = uuidv4();
    run(`INSERT INTO resumes (id, user_id, filename, content) VALUES (?, ?, ?, ?)`,
      [id, req.user.id, req.file.originalname, extractedText]);

    res.json({ 
      id, 
      filename: req.file.originalname,
      success: true 
    });
  } catch (e) {
    console.error("❌ BACKEND UPLOAD ERROR:", e);
    res.status(500).json({ error: 'System Error', message: e.message });
  }
});

// Existing text-based upload (fallback)
router.post('/upload', authMiddleware, async (req, res) => {
  try {
    const { content, filename } = req.body;
    if (!content) return res.status(400).json({ error: 'Resume content is required' });

    const id = uuidv4();
    run(`INSERT INTO resumes (id, user_id, filename, content) VALUES (?, ?, ?, ?)`,
      [id, req.user.id, filename || 'resume.txt', content]);

    res.json({ id, success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// AI Parse
router.post('/ai-parse', authMiddleware, async (req, res) => {
  try {
    const { resumeId } = req.body;
    const resume = get('SELECT * FROM resumes WHERE id = ? AND user_id = ?', [resumeId, req.user.id]);
    if (!resume) return res.status(404).json({ error: 'Resume not found' });

    const skills = await parseResumeSkills(resume.content);
    run(`UPDATE resumes SET parsed_skills = ? WHERE id = ?`, [JSON.stringify(skills), resumeId]);
    res.json({ skills });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// AI Polish
router.post('/ai-polish', authMiddleware, async (req, res) => {
  try {
    const { resumeId } = req.body;
    const resume = get('SELECT * FROM resumes WHERE id = ? AND user_id = ?', [resumeId, req.user.id]);
    if (!resume) return res.status(404).json({ error: 'Resume not found' });

    // If local parsing failed, reconstruct from skills
    let textToPolish = resume.content;
    if (textToPolish.includes("Content could not be parsed locally") && resume.parsed_skills) {
      const skills = JSON.parse(resume.parsed_skills);
      textToPolish = `Professional Resume for ${req.user.name}. Key skills identified: ${skills.map(s => s.name).join(", ")}. Please write a professional summary based on these skills.`;
    }

    const polished = await polishResume(textToPolish);
    run(`UPDATE resumes SET polished_content = ? WHERE id = ?`, [polished, resumeId]);
    res.json({ polished });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE Resume
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    run('DELETE FROM resumes WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ success: true, message: "Resume deleted successfully" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET My Resumes
router.get('/me', authMiddleware, (req, res) => {
  try {
    const resumes = all('SELECT * FROM resumes WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json(resumes);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;

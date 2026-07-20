import { Router } from 'express';
import multer from 'multer';
import { protect } from '../middleware/authMiddleware.js';
import { uploadResume, getResume } from '../controllers/resumeController.js';

// Multer memory storage configuration (prevents disk IO on ephemeral serverless/container platforms)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const isPDF = file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf');
    if (isPDF) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are accepted'), false);
    }
  },
});

const router = Router();

router.use(protect);

router.post('/', upload.single('resume'), uploadResume);
router.get('/', getResume);

// Multer file upload error handler
router.use((err, _req, res, _next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ success: false, message: 'File too large — maximum size is 5 MB' });
  }
  if (err.message === 'Only PDF files are accepted') {
    return res.status(415).json({ success: false, message: 'Only PDF files are accepted' });
  }
  return res.status(500).json({ success: false, message: err.message });
});

export default router;

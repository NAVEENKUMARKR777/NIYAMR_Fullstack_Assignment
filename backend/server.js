const express = require('express');
const cors = require('cors');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const Groq = require('groq-sdk');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || ''
});

// Middleware
app.use(cors());
app.use(express.json());

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Function to check a single rule using Groq API
async function checkRule(pdfText, rule) {
  try {
    const prompt = `You are a document checker. Analyze the following document text and check if it satisfies this rule: "${rule}"

Document text:
${pdfText.substring(0, 8000)} ${pdfText.length > 8000 ? '... (truncated)' : ''}

Respond with a JSON object in this exact format:
{
  "status": "pass" or "fail",
  "evidence": "One sentence showing where the evidence was found (e.g., 'Found in page 1: [quote]')",
  "reasoning": "Brief explanation (1-2 sentences) of why it passes or fails",
  "confidence": number between 0 and 100
}

Only return the JSON object, no other text.`;

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a precise document checker. Always respond with valid JSON only."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      // Using llama-3.3-70b-versatile (replacement for deprecated llama-3.1-70b-versatile)
      // Alternative models: "llama-3.1-8b-instant" (faster) or "mixtral-8x7b-32768"
      model: "llama-3.3-70b-versatile",
      temperature: 0.3,
      max_tokens: 500
    });

    const responseText = completion.choices[0]?.message?.content || '';
    
    // Try to extract JSON from response
    let jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0]);
      return {
        status: result.status || 'fail',
        evidence: result.evidence || 'No evidence found',
        reasoning: result.reasoning || 'Unable to determine',
        confidence: Math.min(100, Math.max(0, result.confidence || 0))
      };
    } else {
      throw new Error('Invalid response format');
    }
  } catch (error) {
    console.error('Error checking rule:', error);
    return {
      status: 'fail',
      evidence: 'Error processing rule',
      reasoning: error.message || 'An error occurred while checking this rule',
      confidence: 0
    };
  }
}

// API endpoint to check PDF against rules
app.post('/api/check-pdf', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    // Parse rules from form data (sent as JSON string)
    let rulesArray = [];
    try {
      if (typeof req.body.rules === 'string') {
        rulesArray = JSON.parse(req.body.rules);
      } else if (Array.isArray(req.body.rules)) {
        rulesArray = req.body.rules;
      } else {
        return res.status(400).json({ error: 'Rules array is required' });
      }
    } catch (error) {
      return res.status(400).json({ error: 'Invalid rules format' });
    }

    if (!Array.isArray(rulesArray) || rulesArray.length === 0) {
      return res.status(400).json({ error: 'At least one rule is required' });
    }

    // Read and parse PDF
    const pdfBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdfParse(pdfBuffer);
    const pdfText = pdfData.text;

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    // Check each rule
    const results = [];
    for (const rule of rulesArray) {
      if (rule && rule.trim()) {
        const result = await checkRule(pdfText, rule.trim());
        results.push({
          rule: rule.trim(),
          ...result
        });
      }
    }

    res.json({ results });
  } catch (error) {
    console.error('Error processing PDF:', error);
    res.status(500).json({ error: error.message || 'Failed to process PDF' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'PDF Checker API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


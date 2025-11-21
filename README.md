# PDF Rule Checker

A full-stack web application that checks PDF documents against custom rules using AI (Groq API). Upload a PDF, define up to 3 rules, and get instant feedback with evidence, reasoning, and confidence scores.

## Features

- 📄 Upload PDF files (2-10 pages recommended)
- ✍️ Define up to 3 custom rules to check
- 🤖 AI-powered rule checking using Groq API (Llama 3.1 70B)
- 📊 Detailed results with:
  - PASS/FAIL status for each rule
  - Evidence sentences showing where rules were found
  - Reasoning explanations
  - Confidence scores (0-100)

## Tech Stack

### Backend
- Node.js + Express
- PDF parsing with `pdf-parse`
- Groq SDK for LLM integration
- Multer for file uploads

### Frontend
- React
- Axios for API calls
- Modern, responsive UI

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Groq API key ([Get one here](https://console.groq.com/))

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd NIYAMR_Fullstack_Assignment
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
GROQ_API_KEY=your_groq_api_key_here
PORT=5000
```

Start the backend server:

```bash
npm start
# or for development with auto-reload:
npm run dev
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

(Optional) Create a `.env` file in the `frontend` directory if your backend runs on a different URL:

```env
REACT_APP_API_URL=http://localhost:5000
```

Start the frontend development server:

```bash
npm start
```

The frontend will run on `http://localhost:3000` and automatically open in your browser.

## Usage

1. **Upload a PDF**: Click the "Upload PDF File" button and select a PDF document (2-10 pages recommended)

2. **Enter Rules**: Fill in up to 3 rules in the text inputs. Examples:
   - "The document must have a purpose section."
   - "The document must mention at least one date."
   - "The document must define at least one term."
   - "The document must mention who is responsible."
   - "The document must list any requirements."

3. **Check Document**: Click the "Check Document" button to analyze the PDF against your rules

4. **View Results**: The results table will show:
   - **Rule**: The rule that was checked
   - **Status**: PASS (green) or FAIL (red)
   - **Evidence**: A sentence showing where evidence was found
   - **Reasoning**: Brief explanation of the result
   - **Confidence**: Score from 0-100 with visual bar

## Project Structure

```
NIYAMR_Fullstack_Assignment/
├── backend/
│   ├── server.js          # Express server and API endpoints
│   ├── package.json       # Backend dependencies
│   ├── .env.example       # Environment variables template
│   └── uploads/           # Temporary PDF storage (auto-created)
├── frontend/
│   ├── src/
│   │   ├── App.js         # Main React component
│   │   ├── App.css        # Styling
│   │   ├── index.js       # React entry point
│   │   └── index.css      # Global styles
│   ├── public/
│   │   └── index.html     # HTML template
│   └── package.json       # Frontend dependencies
└── README.md              # This file
```

## API Endpoints

### POST `/api/check-pdf`
Upload a PDF and check it against rules.

**Request:**
- `Content-Type: multipart/form-data`
- `pdf`: PDF file
- `rules`: JSON array of rule strings

**Response:**
```json
{
  "results": [
    {
      "rule": "The document must mention a date.",
      "status": "pass",
      "evidence": "Found in page 1: 'Published 2024'",
      "reasoning": "Document includes a publication year.",
      "confidence": 92
    }
  ]
}
```

### GET `/api/health`
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "message": "PDF Checker API is running"
}
```

## Environment Variables

### Backend (.env)
- `GROQ_API_KEY`: Your Groq API key (required)
- `PORT`: Server port (default: 5000)

### Frontend (.env)
- `REACT_APP_API_URL`: Backend API URL (default: http://localhost:5000)

## Notes

- PDF files are temporarily stored during processing and automatically deleted after analysis
- Maximum file size: 10MB
- The app uses Groq's Llama 3.1 70B model for rule checking
- For best results, use clear and specific rules

## Troubleshooting

**Backend won't start:**
- Ensure you have a valid `GROQ_API_KEY` in your `.env` file
- Check that port 5000 is not already in use

**Frontend can't connect to backend:**
- Verify the backend is running on port 5000
- Check `REACT_APP_API_URL` in frontend `.env` if using a different port

**PDF upload fails:**
- Ensure the file is a valid PDF
- Check file size (max 10MB)
- Verify CORS is enabled in the backend

## Screenshot of the working UI
<img width="1920" height="1080" alt="Screenshot 2025-11-21 070325" src="https://github.com/user-attachments/assets/76941896-faea-4524-864e-e008eb0542d2" />
<img width="1920" height="1080" alt="Screenshot 2025-11-21 070342" src="https://github.com/user-attachments/assets/e1cdad62-f06c-45dc-93cd-3bad8d9496e3" />



## License

ISC


# Nano Banana Pro Backend

## Setup

1. Install Python dependencies:
```bash
cd backend
pip install -r requirements.txt
```

2. Run the server:
```bash
python server.py
```

The server will start on `http://localhost:5000`

## API Endpoints

- `POST /generate-image` - Generate image from prompt
  - Body: `{ "prompt": "your prompt here" }`
  - Returns: `{ "success": true, "image": "data:image/png;base64,..." }`

- `GET /health` - Check server status

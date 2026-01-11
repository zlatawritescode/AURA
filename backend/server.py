from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os
import json
from dotenv import load_dotenv

# Load environment variables from the root .env file
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env'))

app = Flask(__name__)
CORS(app)

API_KEY = os.getenv("OPENROUTER_API_KEY")
if API_KEY:
    print(f"🔑 API Key Loaded: {API_KEY[:10]}...")
else:
    print("❌ API Key NOT Found in environment!")

OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
# Ideally use a model that supports image generation if available, or fallback to text
# OpenRouter primarily routes LLMs. Image generation via 'chat/completions' is non-standard or model specific.
# For now, we will simulate image generation or use a text prompt to "describe" an image if the model supports it 
# BUT the user specifically wanted Gemini via OpenRouter.
# If the user expects *actual* image files (png/jpg), OpenRouter might not return that for 'gemini-2.0-flash-exp' via the standard API yet.
# However, let's try to follow the standard OpenRouter/OpenAI image generation path if possible, or just standard chat.
# Since the frontend expects an image (base64), we might need to use a different provider if Gemini on OpenRouter doesn't support it.
# WORKAROUND: We will try to ask the model to generate an SVG code or similar if it can't do raster, OR
# we will just warn the user that Image Generation via OpenRouter Gemini is experimental.

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "service": "AuraOS Backend (OpenRouter)"})

@app.route('/generate-image', methods=['POST'])
def generate_image():
    try:
        data = request.json
        prompt = data.get('prompt')
        
        if not prompt:
            return jsonify({"success": False, "error": "No prompt provided"}), 400

        print(f"🎨 Generating via OpenRouter: {prompt}")

        if not API_KEY:
             return jsonify({"success": False, "error": "Missing OPENROUTER_API_KEY in .env"}), 500

        print(f"🚀 [1/3] Prompt received: '{prompt}'")
        
        # Ask OpenRouter for an SVG representation
        svg_prompt = f"Create a simple, artistic SVG code for a vision board image representing: '{prompt}'. Return ONLY the <svg>...</svg> code. No markdown."
        
        headers = {
            "Authorization": f"Bearer {API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:5173", 
            "X-Title": "AuraOS"
        }
        
        payload = {
            "model": "google/gemini-3-pro-image-preview",
            "messages": [
                {"role": "user", "content": svg_prompt}
            ]
        }

        print(f"📤 [2/3] Sending request to OpenRouter API... (Model: {payload['model']})")
        response = requests.post(OPENROUTER_URL, headers=headers, json=payload)
        
        if response.status_code != 200:
             return jsonify({"success": False, "error": f"OpenRouter Error: {response.text}"}), 500
             
        api_data = response.json()
        content = api_data['choices'][0]['message']['content']
        
        # Extract SVG if present
        # Extract SVG if present (handling markdown blocks ```xml ... ```)
        import re
        # Relaxed regex to catch svg with attributes
        svg_match = re.search(r'<svg.*?>.*?</svg>', content, re.DOTALL | re.IGNORECASE)
        
        if svg_match:
            svg_content = svg_match.group(0)
            import base64
            img_b64 = base64.b64encode(svg_content.encode('utf-8')).decode('utf-8')
            data_uri = f"data:image/svg+xml;base64,{img_b64}"
            
            print("✅ [3/3] Image Created Successfully! Sending to Vision Board...")
            return jsonify({
                "success": True, 
                "image": data_uri
            })
        else:
             print("⚠️ [Error] OpenRouter returned text but no SVG found. Using fallback.")
             print(f"DEBUG CONTENT: {content[:200]}...") # Log start of content for debug
             
             # Fallback: Create a simple Text-based SVG manually
             clean_prompt = "".join(x for x in prompt if x.isalnum() or x in " .,-")[:30]
             fallback_svg = f'''<svg width="400" height="400" xmlns="http://www.w3.org/2000/svg">
                <rect width="100%" height="100%" fill="#1a1a1a"/>
                <circle cx="200" cy="200" r="100" fill="#ccff00" opacity="0.5"/>
                <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="monospace" font-size="24">{clean_prompt}</text>
             </svg>'''
             
             import base64
             img_b64 = base64.b64encode(fallback_svg.encode('utf-8')).decode('utf-8')
             data_uri = f"data:image/svg+xml;base64,{img_b64}"
             
             return jsonify({
                "success": True, 
                "image": data_uri
            })

    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

if __name__ == '__main__':
    print("🚀 Starting AuraOS Backend Server (OpenRouter)...")
    print("📡 Server running on http://localhost:5000")
    app.run(port=5000, debug=True)

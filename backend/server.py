from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image
import numpy as np
import io
from PIL import Image
import requests
import json

GEMINI_API_KEY = "YOUR_GEMINI_API_KEY_HERE"  # Replace with your actual key or use env var
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GEMINI_API_KEY}"

app = FastAPI()

# Enable CORS for React Native to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Try to load the model
try:
    import os
    model_path = os.path.join(os.path.dirname(__file__), '..', 'my_model.h5')
    model = load_model(model_path)
    print("Model loaded successfully.")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

class_indices = {
    0: 'Basal Cell Carcinoma',
    1: 'Melanoma',
    2: 'Squamous Cell Carcinoma',
}

@app.post("/predict/")
async def predict(file: UploadFile = File(...)):
    if model is None:
        return {"error": "Model not loaded on server."}
    
    try:
        # Read the image file
        contents = await file.read()
        img = Image.open(io.BytesIO(contents)).convert('RGB')
        
        # Resize to match model's expected input (299, 299)
        img = img.resize((299, 299))
        
        # Preprocess
        img_array = image.img_to_array(img)
        img_array = np.expand_dims(img_array, axis=0)
        img_array /= 255.0
        
        # Predict
        prediction = model.predict(img_array)
        predicted_class_index = int(np.argmax(prediction, axis=1)[0])
        predicted_class_name = class_indices.get(predicted_class_index, "Unknown")
        
        confidence_scores = prediction[0].tolist()
        confidence = confidence_scores[predicted_class_index]
        
        # Generate Dynamic Report with Gemini
        ai_report = ""
        risk_level = "Unknown"
        try:
            prompt = f"Act as a professional dermatologist. A skin lesion analysis has detected '{predicted_class_name}'. Write a professional, concise medical report. You MUST output your response as a raw, valid JSON object with exactly two keys: 'risk_level' (must be exactly 'Low', 'Medium', or 'High' based on the danger of the condition) and 'ai_report' (a markdown formatted string containing the report with Description, Symptoms, and Precautions). Do not wrap the JSON in markdown code blocks."
            payload = {
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"temperature": 0.7, "maxOutputTokens": 300}
            }
            res = requests.post(GEMINI_URL, json=payload, timeout=15)
            res.raise_for_status()
            full_text = res.json()["candidates"][0]["content"]["parts"][0]["text"].strip()
            
            # Remove markdown JSON wrappers if Gemini accidentally adds them
            if full_text.startswith("```json"):
                full_text = full_text[7:]
            if full_text.startswith("```"):
                full_text = full_text[3:]
            if full_text.endswith("```"):
                full_text = full_text[:-3]
                
            import json
            parsed = json.loads(full_text.strip())
            
            risk_level = parsed.get("risk_level", "Unknown")
            ai_report = parsed.get("ai_report", "No detailed report generated.")
                
        except Exception as e:
            err_msg = str(e)
            print(f"Gemini error: {err_msg}")
            ai_report = f"AI API failed to generate a detailed report. Error: {err_msg}"

        return {
            "predicted_class": predicted_class_name,
            "predicted_index": predicted_class_index,
            "confidence": confidence,
            "all_scores": confidence_scores,
            "filename": file.filename,
            "ai_report": ai_report,
            "risk_level": risk_level.replace("*", "").strip()
        }
    except Exception as e:
        return {"error": str(e)}

@app.get("/")
def read_root():
    return {"message": "Skin Cancer Detection API is running. Send a POST request to /predict/ with an image."}

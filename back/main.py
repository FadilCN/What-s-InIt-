import re
from fastapi import FastAPI,  UploadFile, File, HTTPException
from pydantic import BaseModel
import google.generativeai as genai
from ultralytics import YOLO
from PIL import Image
import io
from typing import List
import json
from fastapi.middleware.cors import CORSMiddleware
import requests

# Configure API keys
genai.configure(api_key="<gemni_api_key>")
x_rapidapi_key="<rapid_api_key>" #https://rapidapi.com/neoscrap-net/api/google-search72
x_rapidapi_host = "<gemni_api_host>"  #https://rapidapi.com/neoscrap-net/api/google-search72


app = FastAPI()
model = YOLO("yolov8x.pt")

origins = ["http://localhost:5175"] 

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,              
    allow_credentials=True,             
    allow_methods=["*"],             
    allow_headers=["*"],                
)

stored_input = ""
stored_image = None

class Parameters(BaseModel):
    ingredients: List[str] = []
    difficulty: str  = "Any"
    cuisine: str = "Any"
    meal_type: str = "Any"
    servings: int = 1
    is_vegetarian: bool = False
    allergies: str = "No Allergies"
    cooking_time: str = "Any"
    tags: str = "nothing"

parameter = Parameters()


@app.post("/upload")
async def upload(file: UploadFile = File(...)):
    global stored_image
    data = await file.read()  
    stored_image = Image.open(io.BytesIO(data))
    return ("uploaded sucessfully")

@app.get("/yolo")
def Yolo_res():
    global stored_image, parameter
    result = model(stored_image)[0] 
    names = [model.names[int(c)] for c in result.boxes.cls]
    parameter.ingredients = list(set(names))
    return (parameter.ingredients)

@app.post("/parameters")
def post_inc(data: Parameters):
    global parameter
    parameter.ingredients = parameter.ingredients + data.ingredients
    parameter.difficulty = data.difficulty
    parameter.cuisine = data.cuisine
    parameter.meal_type = data.meal_type
    parameter.servings = data.servings
    parameter.is_vegetarian = data.is_vegetarian
    parameter.allergies = data.allergies
    parameter.tags = data.tags
    return parameter


@app.get("/Gemni")
def gemini_res():
    prompt = f"""
    Create a REAL, EDIBLE recipe using ONLY the ingredients provided below.
    You MUST return a proper recipe that can actually be cooked and eaten.
    Do NOT turn this into a tasting experience, meditation, art description, or conceptual exercise.

    Ingredients: {json.dumps(parameter.ingredients)}
    Cuisine: {parameter.cuisine}
    Difficulty to prepare: {parameter.difficulty}
    Meal Type: {parameter.meal_type}
    Servings: {parameter.servings}
    Vegetarian: {parameter.is_vegetarian}
    Allergies to avoid: {parameter.allergies}
    Tags: {parameter.tags}

    Output format:
    Return a valid JSON object with this structure:
    {{
    "title": "<recipe title>",
    "ingredients": ["<ingredient 1>", "<ingredient 2>", ...],
    "instructions": ["<step 1>", "<step 2>", ...],
    "prep_time": "<preperation time>"
    "serving": "<serving size> person"
    }}

    Rules:
    - Return *only* valid JSON.
    - Do not include code fences, markdown, or explanations.
    - Format it as ```json.
    - Instructions should be very descriptive
    - If the ingredients list is limited, STILL make a simple edible recipe.
    - Do NOT create symbolic or experimental steps.
    - you are in a senario where u are given list of food products
    - Utilize Maximum ingredents from the given 
    - you are made to produce a recipe with only the given ingredients
    - You should make something that can be edibe with the list of ingredients
    - Ingredients list must match the items given 
    - The instructions must be practical cooking steps.
    - The title should be a regular name  
    """
    model = genai.GenerativeModel("gemini-2.5-flash")
    response = model.generate_content(prompt)
    raw_text = response.text
    cleaned_text = re.sub(r"^```json\s*|\s*```$", "", raw_text, flags=re.MULTILINE).strip()
    cleaned_text = cleaned_text.replace('\\"', '"')
    data = json.loads(cleaned_text)
    return data


@app.get("/img")
def img(q: str):
    global x_rapidapi_host , x_rapidapi_key 
    url = "https://google-search72.p.rapidapi.com/imagesearch"
    params = {"q": q, "gl": "us", "lr": "lang_en", "num": "1", "page": "1"}
    headers = {
        "x-rapidapi-key": x_rapidapi_key,
        "x-rapidapi-host": x_rapidapi_host
    }

    r = requests.get(url, headers=headers, params=params).json()

    return r["items"][0]["originalImageUrl"]

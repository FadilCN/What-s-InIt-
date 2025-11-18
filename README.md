# What's InIt!

**What's InIt!** is a smart culinary assistant designed to solve the common problem of deciding what to cook with available ingredients. By simply snapping a photo, the application uses AI to detect ingredients and generates instant, tasty meal ideas.



## Preview

![Application Screenshot 1](image/1.jpg)

![Application Screenshot 2](image/2.jpg)

![Application Screenshot 3](image/3.jpg)



## Concept

The goal of this project was to conduct a deep dive into integrating Computer Vision and Generative AI to solve the daily dinner dilemma. It addresses the issue of food waste and decision fatigue by focusing on the "make something with what you got" philosophy.

The system uses object detection to identify ingredients directly from user photos. The generated recipes are fully customizable, allowing users to filter results based on cuisine, difficulty, allergies, meal time, dietary preferences (veg/non-veg), and available cooking time.


## Tech Stack

- **React** – Used for the responsive frontend interface.
- **FastAPI** – Handles the backend logic and API requests.
- **YOLO** – Utilized for real-time AI object detection to identify ingredients.
- **Google Gemini API** – Powers the generative AI logic for creating custom recipes.


## Known Issues

The object detection system currently runs on YOLOv8 with a limited dataset. It is trained on only 80 specific classes, so it will not detect all types of ingredients present in an image.


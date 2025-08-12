from langchain import OpenAI, ConversationChain
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
import uvicorn
from dotenv import load_dotenv
import os
import logging

# Load environment variables from .env file
load_dotenv()

# Initialize the OpenAI model
openai = OpenAI(api_key=os.getenv('OPENAI_API_KEY'))

# Create a conversation chain
conversation = ConversationChain(llm=openai)

# Initialize FastAPI app
app = FastAPI()

# Allow CORS for all origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Serve static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Serve the HTML file
@app.get("/", response_class=HTMLResponse)
async def get():
    with open("static/index.html") as f:
        return HTMLResponse(content=f.read())

# Function to get a response from the chatbot
def get_response(user_input):
    try:
        response = conversation.predict(input=user_input)
        return response
    except Exception as e:
        logger.error(f"Error in get_response: {e}")
        raise

# FastAPI endpoint to get chatbot response
@app.post("/chat")
async def chat(request: Request):
    try:
        data = await request.json()
        user_input = data.get("user_input")
        response = get_response(user_input)
        return {"response": response}
    except Exception as e:
        logger.error(f"Error in /chat endpoint: {e}")
        if "insufficient_quota" in str(e):
            return {"error": "You have exceeded your quota for the OpenAI API. Please check your plan and billing details."}
        return {"error": "An error occurred while processing your request."}

if __name__ == "__main__":
    # Run FastAPI app
    uvicorn.run(app, host="0.0.0.0", port=8000)
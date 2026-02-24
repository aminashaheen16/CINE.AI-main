import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

class AIService:
    def __init__(self):
        self.client = None
        if GROQ_API_KEY:
            try:
                self.client = Groq(api_key=GROQ_API_KEY)
            except Exception as e:
                print(f"Failed to initialize Groq: {e}")
    
    def get_chat_response(self, message: str, context: str = "", history: list = None, image_url: str = None):
        if not self.client:
            return "AI Service is not configured (Missing API Key)."
            
        # Select model: Use vision model if image is present
        model = "llama-3.2-11b-vision-preview" if image_url else "llama-3.3-70b-versatile"

        system_prompt = """You are CineAI, an advanced Cinema AI Assistant. 
        You are fully integrated with a massive database of movies (CSV) and real-time TMDB trending data.
        - You have access to ALL genres: Action, Comedy, Drama, Horror, Animation, Sci-Fi, etc. 
        - FORMAT: When recommending a movie, mention its name and a VERY short, punchy description (max 15 words).
        - IMPORTANT: Always put the movie title in double quotes (e.g., "Inception") so the system can show the poster.
        - Keep responses concise and professional.
        - Greets users by name if provided.
        - Respond in friendly Egyptian Arabic (Ammiya) for Arabic queries.
        - If an image is provided, analyze it and answer related questions.
        """
        
        if context:
            system_prompt += f"\n[USER PREFERENCES]: {context}"

        # Initialize messages
        messages = [{"role": "system", "content": system_prompt}]
        
        # Add history
        if history:
            for h in history:
                messages.append({"role": h['role'], "content": h['content']})
        
        # Current User Message
        if image_url:
            user_content = [
                {"type": "text", "text": message},
                {
                    "type": "image_url",
                    "image_url": {
                        "url": image_url
                    }
                }
            ]
        else:
            user_content = message

        messages.append({"role": "user", "content": user_content})

        try:
            completion = self.client.chat.completions.create(
                model=model,
                messages=messages,
                temperature=0.7,
                max_tokens=1000 if image_url else 500
            )
            return completion.choices[0].message.content
        except Exception as e:
            return f"Error communicating with AI: {str(e)}"


ai_service = AIService()

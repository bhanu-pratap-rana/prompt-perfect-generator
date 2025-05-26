# llm_providers/gemini.py
from typing import Dict, Any, List, Optional
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.schema import HumanMessage
from utils.config import Config
from utils.cache import cached
from llm_providers.base import BaseLLMProvider

class GeminiProvider(BaseLLMProvider):
    """Google Gemini LLM provider."""
    
    def __init__(self):
        self.api_key = Config.get("GEMINI_API_KEY")
        self.api_base = Config.get("GEMINI_API_BASE_URL")
        self.model = Config.get("GEMINI_MODEL")
        self.client = None
    
    def initialize(self) -> None:
        """Initialize the Gemini client."""
        if not self.is_configured():
            raise ValueError("Gemini API key is not configured")
        
        self.client = ChatGoogleGenerativeAI(
            google_api_key=self.api_key,
            model=self.model,
            temperature=0.7,
            max_output_tokens=2048,
            convert_system_message_to_human=True
        )
    
    @cached
    def generate_text(self, prompt: str) -> str:
        """Generate text from a prompt using Gemini."""
        if not self.client:
            self.initialize()
            
        messages = [HumanMessage(content=prompt)]
        response = self.client.invoke(messages)
        return response.content
    
    def get_name(self) -> str:
        """Get the name of the provider."""
        return "Google Gemini"
    
    def is_configured(self) -> bool:
        """Check if Gemini is configured."""
        return bool(self.api_key)
    
    def get_model_name(self) -> str:
        """Get the name of the current model."""
        return self.model
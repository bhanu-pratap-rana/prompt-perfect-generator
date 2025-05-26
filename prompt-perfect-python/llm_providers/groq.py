# llm_providers/groq.py
from typing import Dict, Any, List, Optional
from langchain_groq import ChatGroq
from langchain.schema import HumanMessage
from utils.config import Config
from utils.cache import cached
from llm_providers.base import BaseLLMProvider

class GroqProvider(BaseLLMProvider):
    """Groq LLM provider."""
    
    def __init__(self):
        self.api_key = Config.get("GROQ_API_KEY")
        self.api_base = Config.get("GROQ_API_BASE_URL")
        self.model = Config.get("GROQ_MODEL")
        self.client = None
    
    def initialize(self) -> None:
        """Initialize the Groq client."""
        if not self.is_configured():
            raise ValueError("Groq API key is not configured")
        
        self.client = ChatGroq(
            groq_api_key=self.api_key,
            model_name=self.model,
            temperature=0.7,
            max_tokens=2048
        )
    
    @cached
    def generate_text(self, prompt: str) -> str:
        """Generate text from a prompt using Groq."""
        if not self.client:
            self.initialize()
            
        messages = [HumanMessage(content=prompt)]
        response = self.client.invoke(messages)
        return response.content
    
    def get_name(self) -> str:
        """Get the name of the provider."""
        return "Groq"
    
    def is_configured(self) -> bool:
        """Check if Groq is configured."""
        return bool(self.api_key)
    
    def get_model_name(self) -> str:
        """Get the name of the current model."""
        return self.model
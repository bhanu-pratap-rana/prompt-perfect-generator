# llm_providers/cohere.py
from typing import Dict, Any, List, Optional
from langchain_cohere import ChatCohere
from langchain.schema import HumanMessage
from utils.config import Config
from utils.cache import cached
from llm_providers.base import BaseLLMProvider

class CohereProvider(BaseLLMProvider):
    """Cohere LLM provider."""
    
    def __init__(self):
        self.api_key = Config.get("COHERE_API_KEY")
        self.api_base = Config.get("COHERE_API_BASE_URL")
        self.model = Config.get("COHERE_MODEL")
        self.client = None
    
    def initialize(self) -> None:
        """Initialize the Cohere client."""
        if not self.is_configured():
            raise ValueError("Cohere API key is not configured")
        
        self.client = ChatCohere(
            cohere_api_key=self.api_key,
            model=self.model,
            temperature=0.7,
            max_tokens=2048
        )
    
    @cached
    def generate_text(self, prompt: str) -> str:
        """Generate text from a prompt using Cohere."""
        if not self.client:
            self.initialize()
            
        messages = [HumanMessage(content=prompt)]
        response = self.client.invoke(messages)
        return response.content
    
    def get_name(self) -> str:
        """Get the name of the provider."""
        return "Cohere"
    
    def is_configured(self) -> bool:
        """Check if Cohere is configured."""
        return bool(self.api_key)
    
    def get_model_name(self) -> str:
        """Get the name of the current model."""
        return self.model
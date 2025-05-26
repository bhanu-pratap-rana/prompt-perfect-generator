# llm_providers/openrouter.py
from typing import Dict, Any, List, Optional
from langchain_openai import ChatOpenAI
from langchain.schema import HumanMessage
from utils.config import Config
from utils.cache import cached
from llm_providers.base import BaseLLMProvider

class OpenRouterProvider(BaseLLMProvider):
    """OpenRouter LLM provider."""
    
    def __init__(self):
        self.api_key = Config.get("OPENROUTER_API_KEY")
        self.api_base = Config.get("OPENROUTER_API_BASE_URL")
        self.model = Config.get("OPENROUTER_MODEL")
        self.client = None
    
    def initialize(self) -> None:
        """Initialize the OpenRouter client."""
        if not self.is_configured():
            raise ValueError("OpenRouter API key is not configured")
        
        self.client = ChatOpenAI(
            openai_api_key=self.api_key,
            base_url=self.api_base,
            model=self.model,
            temperature=0.7,
            max_tokens=2048
        )
    
    @cached
    def generate_text(self, prompt: str) -> str:
        """Generate text from a prompt using OpenRouter."""
        if not self.client:
            self.initialize()
            
        messages = [HumanMessage(content=prompt)]
        response = self.client.invoke(messages)
        return response.content
    
    def get_name(self) -> str:
        """Get the name of the provider."""
        return "OpenRouter"
    
    def is_configured(self) -> bool:
        """Check if OpenRouter is configured."""
        return bool(self.api_key)
    
    def get_model_name(self) -> str:
        """Get the name of the current model."""
        return self.model
# llm_providers/base.py
from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional

class BaseLLMProvider(ABC):
    """Base class for all LLM providers."""
    
    @abstractmethod
    def initialize(self) -> None:
        """Initialize the LLM provider."""
        pass
    
    @abstractmethod
    def generate_text(self, prompt: str) -> str:
        """Generate text from a prompt."""
        pass
    
    @abstractmethod
    def get_name(self) -> str:
        """Get the name of the provider."""
        pass
    
    @abstractmethod
    def is_configured(self) -> bool:
        """Check if the provider is configured."""
        pass
    
    @abstractmethod
    def get_model_name(self) -> str:
        """Get the name of the current model."""
        pass
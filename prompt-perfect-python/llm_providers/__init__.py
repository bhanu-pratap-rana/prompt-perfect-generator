# llm_providers/__init__.py
from typing import Dict, List, Any, Optional
from utils.config import Config
from llm_providers.base import BaseLLMProvider
from llm_providers.groq import GroqProvider
from llm_providers.cohere import CohereProvider
from llm_providers.openrouter import OpenRouterProvider
from llm_providers.ollama import OllamaProvider

class LLMProviderManager:
    """Manages LLM providers and provides access to them."""
    
    _providers: Dict[str, BaseLLMProvider] = {}
    
    @classmethod
    def initialize(cls) -> None:
        """Initialize all providers."""
        # Create provider instances
        cls._providers = {
            "groq": GroqProvider(),
            "cohere": CohereProvider(),
            "openrouter": OpenRouterProvider(),
            "ollama": OllamaProvider()
        }
    
    @classmethod
    def get_provider(cls, provider_name: Optional[str] = None) -> BaseLLMProvider:
        """Get a provider by name, or the default provider if none specified."""
        if not cls._providers:
            cls.initialize()
        
        # If no provider specified, use the default
        if not provider_name:
            provider_name = Config.get_default_provider()
        
        # Get the provider
        provider = cls._providers.get(provider_name)
        if not provider:
            raise ValueError(f"Provider '{provider_name}' not found")
        
        # Check if the provider is configured
        if not provider.is_configured():
            raise ValueError(f"Provider '{provider_name}' is not configured")
        
        return provider
    
    @classmethod
    def get_configured_providers(cls) -> List[str]:
        """Get a list of configured providers."""
        if not cls._providers:
            cls.initialize()
        
        return [name for name, provider in cls._providers.items() if provider.is_configured()]
    
    @classmethod
    def provider_configured(cls, provider_name: str) -> bool:
        """Check if a provider is configured."""
        if not cls._providers:
            cls.initialize()
            
        provider = cls._providers.get(provider_name)
        if not provider:
            return False
            
        return provider.is_configured()
    
    @classmethod
    def generate_text(cls, prompt: str, provider_name: Optional[str] = None) -> str:
        """Generate text using the specified provider (or default if none specified)."""
        provider = cls.get_provider(provider_name)
        return provider.generate_text(prompt)

# Initialize the LLM provider manager
LLMProviderManager.initialize()
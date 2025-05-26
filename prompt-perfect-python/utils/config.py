# utils/config.py
import os
from dotenv import load_dotenv
from typing import Dict, Any, Optional

# Load environment variables from .env file
load_dotenv()

class Config:
    """Configuration manager for Prompt Perfect application."""
    
    # Default configuration values
    _defaults = {
        # Groq configuration
        "GROQ_API_KEY": "",
        "GROQ_API_BASE_URL": "https://api.groq.com/openai/v1",
        "GROQ_MODEL": "llama-3.3-70b-versatile",
        
        # Google Gemini configuration
        "GEMINI_API_KEY": "",
        "GEMINI_API_BASE_URL": "https://generativelanguage.googleapis.com/v1beta2",
        "GEMINI_MODEL": "gemini-1.5-flash",
        
        # Cohere configuration
        "COHERE_API_KEY": "",
        "COHERE_API_BASE_URL": "https://api.cohere.com/v2",
        "COHERE_MODEL": "command-a-03-2025",
        
        # OpenRouter configuration
        "OPENROUTER_API_KEY": "",
        "OPENROUTER_API_BASE_URL": "https://openrouter.ai/api/v1",
        "OPENROUTER_MODEL": "mistral-7b",
        
        # Ollama configuration
        "OLLAMA_API_BASE_URL": "http://127.0.0.1:11434/v1",
        "OLLAMA_MODEL": "deepseek-r1:8b",
        
        # Default OpenAI configuration (for compatibility)
        "OPENAI_API_KEY": "",
        "OPENAI_API_BASE_URL": "https://api.openai.com/v1",
        "OPENAI_MODEL": "gpt-3.5-turbo",
        
        # Global settings
        "DEFAULT_PROVIDER": "groq",
        "CACHE_DURATION": 86400,  # 24 hours in seconds
        "API_RATE_LIMIT": 60  # Requests per minute
    }
    
    _config: Dict[str, Any] = {}
    
    @classmethod
    def load(cls) -> None:
        """Load configuration from environment variables."""
        cls._config = cls._defaults.copy()
        
        # Override defaults with environment variables
        for key in cls._defaults:
            env_value = os.environ.get(key)
            if env_value is not None:
                # Convert to appropriate type
                if isinstance(cls._defaults[key], int):
                    cls._config[key] = int(env_value)
                elif isinstance(cls._defaults[key], float):
                    cls._config[key] = float(env_value)
                elif isinstance(cls._defaults[key], bool):
                    cls._config[key] = env_value.lower() in ("true", "yes", "1", "t", "y")
                else:
                    cls._config[key] = env_value
    
    @classmethod
    def get(cls, key: str, default: Any = None) -> Any:
        """Get a configuration value."""
        # Load config if not loaded yet
        if not cls._config:
            cls.load()
        return cls._config.get(key, default)
    
    @classmethod
    def set(cls, key: str, value: Any) -> None:
        """Set a configuration value."""
        cls._config[key] = value
    
    @classmethod
    def get_all(cls) -> Dict[str, Any]:
        """Get all configuration values."""
        # Load config if not loaded yet
        if not cls._config:
            cls.load()
        return cls._config.copy()
    
    @classmethod
    def provider_configured(cls, provider: str) -> bool:
        """Check if a provider is configured."""
        if provider == "groq":
            return bool(cls.get("GROQ_API_KEY"))
        elif provider == "gemini":
            return bool(cls.get("GEMINI_API_KEY"))
        elif provider == "cohere":
            return bool(cls.get("COHERE_API_KEY"))
        elif provider == "openrouter":
            return bool(cls.get("OPENROUTER_API_KEY"))
        elif provider == "ollama":
            return bool(cls.get("OLLAMA_API_BASE_URL"))
        elif provider == "openai":
            return bool(cls.get("OPENAI_API_KEY"))
        return False
    
    @classmethod
    def get_default_provider(cls) -> str:
        """Get the default provider."""
        default = cls.get("DEFAULT_PROVIDER", "groq")
        # If the default provider is not configured, try to find one that is
        if not cls.provider_configured(default):
            for provider in ["groq", "gemini", "cohere", "openrouter", "ollama", "openai"]:
                if cls.provider_configured(provider):
                    return provider
        return default


# Initialize configuration
Config.load()
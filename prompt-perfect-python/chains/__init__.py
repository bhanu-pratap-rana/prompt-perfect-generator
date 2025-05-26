# chains/__init__.py
from typing import Dict, Any
from chains.prompt_improvement import PromptImprovementChain
from chains.content_extraction import ContentExtractionChain
from chains.code_generation import CodeGenerationChain

class ChainManager:
    """Manages the different chains and provides access to them."""
    
    @staticmethod
    def improve_prompt(prompt: str, provider_name: str = None) -> Dict[str, Any]:
        """Improve a prompt."""
        return PromptImprovementChain.run(prompt, provider_name)
    
    @staticmethod
    def generate_prompt(text: str, provider_name: str = None) -> Dict[str, Any]:
        """Generate a prompt from plain English text."""
        return PromptImprovementChain.generate_prompt(text, provider_name)
    
    @staticmethod
    def extract_content(url: str, provider_name: str = None) -> Dict[str, Any]:
        """Extract and analyze content from a URL."""
        return ContentExtractionChain.run(url, provider_name)
    
    @staticmethod
    def generate_code(requirements: str, language: str, provider_name: str = None) -> Dict[str, Any]:
        """Generate code from requirements."""
        return CodeGenerationChain.run(requirements, language, provider_name)
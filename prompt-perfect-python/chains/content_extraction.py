# chains/content_extraction.py
from typing import Dict, Any
from llm_providers import LLMProviderManager
from utils.web_loader import web_loader
from utils.cache import cached

class ContentExtractionChain:
    """Chain for extracting and analyzing content from URLs."""
    
    @staticmethod
    @cached
    def run(url: str, provider_name: str = None) -> Dict[str, Any]:
        """Run the content extraction chain."""
        # Load the content from the URL
        content = web_loader.extract_text(url)
        title = web_loader.get_title(url)
        
        # If content is too long, truncate it
        if len(content) > 10000:
            content = content[:10000] + "...[content truncated due to length]"
        
        instruction = f"""Extract and summarize the key information from the following webpage content:
        
        Title: {title}
        URL: {url}
        Content: {content}
        
        Provide a structured summary with the main points, any data or statistics, and key takeaways.
        Format your response in markdown."""
        
        # Generate text using the LLM provider
        result = LLMProviderManager.generate_text(instruction, provider_name)
        
        return {
            "url": url,
            "title": title,
            "content_length": len(content),
            "summary": result,
            "provider": provider_name or LLMProviderManager.get_provider().get_name(),
            "model": LLMProviderManager.get_provider(provider_name).get_model_name()
        }
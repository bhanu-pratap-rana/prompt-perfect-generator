# llm_providers/ollama.py
from typing import Dict, Any, List, Optional
import requests
import json
import re
from utils.config import Config
from utils.cache import cached
from llm_providers.base import BaseLLMProvider

# Try to use the newer, recommended Ollama package
try:
    from langchain_ollama import OllamaLLM
    USING_NEW_OLLAMA = True
except ImportError:
    # Fall back to the older, deprecated package
    from langchain_community.llms import Ollama
    USING_NEW_OLLAMA = False

class OllamaProvider(BaseLLMProvider):
    """Ollama LLM provider (local)."""
    
    def __init__(self):
        self.api_base = Config.get("OLLAMA_API_BASE_URL", "http://127.0.0.1:11434/v1")
        self.model = Config.get("OLLAMA_MODEL", "deepseek-r1:14b")
        self.client = None
        # Extract the base URL without the version path for direct API access
        self.base_url = self.api_base.split('/v1')[0]
    
    def initialize(self) -> None:
        """Initialize the Ollama client."""
        if not self.is_configured():
            raise ValueError("Ollama API is not accessible")
        
        # We don't actually need to initialize a client, as we'll use direct API calls
        pass
    
    def _clean_response(self, text: str) -> str:
        """Clean the response text to remove thinking process and extract only the improved prompt."""
        # Remove any HTML-like thinking tags
        text = re.sub(r'<think>.*?</think>', '', text, flags=re.DOTALL)
        
        # If response includes meta-commentary about improving the prompt
        if "trying to figure out how to improve this prompt" in text.lower() or "i'm trying to" in text.lower():
            # Look for the actual prompt in the last part of the text - often it's after "Could you analyze..."
            last_paragraph = text.split('\n\n')[-1]
            if len(last_paragraph) > 100:  # If it's a substantial paragraph, use it
                return last_paragraph
            
            # If there's a clear prompt extraction pattern (e.g., final paragraph with "Could you analyze...")
            prompt_matches = re.findall(r'(?:Could you|Please) analyze[\w\W]*', text)
            if prompt_matches:
                return prompt_matches[-1].strip()
        
        # Check if there are multiple paragraphs and the first ones look like reasoning
        paragraphs = [p.strip() for p in text.split('\n\n') if p.strip()]
        if len(paragraphs) > 2:
            first_para = paragraphs[0].lower()
            if ("okay" in first_para or "i think" in first_para or "i notice" in first_para or 
                "i'm trying" in first_para or "i should" in first_para):
                # Remove the reasoning paragraphs but keep the final prompt
                # Look for paragraphs that don't start with "I" or "If" or "This" or "Let me" or "My" or "For" or "Another"
                for para in paragraphs[1:]:
                    first_word = para.split()[0].lower() if para.split() else ""
                    if not any(para.lower().startswith(phrase) for phrase in ["i ", "if ", "this ", "let me", "my ", "for ", "another ", "putting "]):
                        if len(para) > 50:  # Make sure it's substantial
                            return para
        
        # Default to returning the entire text if we can't find a clear pattern
        return text
    
    @cached
    def generate_text(self, prompt: str) -> str:
        """Generate text from a prompt using Ollama."""
        # Use direct API call to /api/generate endpoint, which is more reliable
        try:
            # Ollama API requires a longer timeout for larger models
            timeout = 120  # 2 minutes should be enough for most responses
            
            # Make the API call
            print(f"Calling Ollama API with model: {self.model}")
            response = requests.post(
                f"{self.base_url}/api/generate",
                json={"model": self.model, "prompt": prompt, "stream": False},
                timeout=timeout
            )
            
            # Check for errors
            if response.status_code != 200:
                raise ValueError(f"Ollama API returned status code {response.status_code}: {response.text}")
            
            # Ollama can sometimes return multiple JSON objects in a streaming format,
            # even when stream=False. We need to handle this specially.
            try:
                # First try to parse as a single JSON object
                result = response.json()
                text = result.get("response", "")
            except json.JSONDecodeError:
                # If that fails, try to parse the first line only
                print("Parsing Ollama response as streaming format...")
                text = response.text.strip()
                if text:
                    # Try to parse the first line as JSON
                    first_line = text.split('\n')[0]
                    try:
                        json_response = json.loads(first_line)
                        text = json_response.get("response", "")
                        
                        # If there are more lines, combine their responses
                        combined_text = text
                        for line in text.split('\n')[1:]:
                            if line.strip():
                                try:
                                    json_obj = json.loads(line)
                                    combined_text += json_obj.get("response", "")
                                except:
                                    pass
                        
                        if combined_text:
                            text = combined_text
                            
                    except json.JSONDecodeError:
                        # As a last resort, just clean up the raw text
                        print("Could not parse Ollama response as JSON, cleaning raw text")
                        # Try to clean up the response - remove anything that looks like JSON syntax
                        clean_text = text.replace('{"response":"', '')
                        clean_text = clean_text.replace('","done":false}', ' ')
                        clean_text = clean_text.replace('{"done":true}', '')
                        text = clean_text.strip()
            
            # Now clean the text to remove the model's thinking process
            cleaned_text = self._clean_response(text)
            print(f"Original text length: {len(text)}, Cleaned text length: {len(cleaned_text)}")
            return cleaned_text
            
        except Exception as e:
            error_msg = str(e)
            print(f"Error calling Ollama API: {error_msg}")
            raise ValueError(f"Ollama API call failed: {error_msg}")
    
    def get_name(self) -> str:
        """Get the name of the provider."""
        return "Ollama"
    
    def is_configured(self) -> bool:
        """Check if Ollama is configured and running."""
        if not self.api_base:
            return False
        
        # Check if the model exists in Ollama
        try:
            # Check models available via API
            response = requests.get(f"{self.base_url}/api/tags", timeout=5)
            if response.status_code == 200:
                models = response.json().get("models", [])
                model_names = [model.get("name") for model in models]
                print(f"Available Ollama models: {model_names}")
                
                # Check if our model is in the list
                if self.model in model_names:
                    return True
                else:
                    # Try to match partial model name (ignoring version tags)
                    base_model = self.model.split(':')[0]
                    for model in model_names:
                        if model.startswith(base_model):
                            print(f"Found partial model match: {model} for {self.model}")
                            # Update to the actual model name
                            self.model = model
                            return True
                    
                    print(f"Model {self.model} not found in Ollama. Available models: {model_names}")
                    return False
            else:
                print(f"Failed to get Ollama models. Status code: {response.status_code}")
                return False
        except Exception as e:
            print(f"Error checking Ollama configuration: {str(e)}")
            return False
    
    def get_model_name(self) -> str:
        """Get the name of the current model."""
        return self.model
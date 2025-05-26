# chains/prompt_improvement.py
from typing import Dict, Any, List
from llm_providers import LLMProviderManager
from utils.cache import cached
import concurrent.futures
import traceback

class PromptImprovementChain:
    """Chain for improving prompts."""
    
    # Only use Groq and Ollama as default providers
    PRIMARY_PROVIDERS = ["groq", "ollama"]
    FALLBACK_PROVIDERS = ["openrouter"]
    
    @staticmethod
    def _improve_with_provider(prompt: str, provider_name: str) -> Dict[str, Any]:
        """Run the prompt improvement with a specific provider."""
        try:
            instruction = f"""You are Prompt Perfect, an expert at improving prompts for AI systems.

Your task is to analyze and improve the following prompt:

{prompt}

Make the prompt more effective by:
1. Making it more specific and detailed
2. Including better context and examples
3. Using clearer language
4. Addressing potential ambiguities

Please ONLY return the improved prompt text. DO NOT include any explanations, sections, formatting tags, or additional commentary.
Your entire response should be just the improved prompt that can be used directly with an AI system."""
            
            # Generate text using the LLM provider
            result = LLMProviderManager.generate_text(instruction, provider_name)
            
            # Just return the raw result as the improved prompt
            improved_prompt = result.strip()
            
            return {
                "original_prompt": prompt,
                "improved_prompt": improved_prompt,
                "provider": provider_name,
                "model": LLMProviderManager.get_provider(provider_name).get_model_name(),
                "success": True
            }
        except Exception as e:
            error_trace = traceback.format_exc()
            print(f"Error with provider {provider_name}: {str(e)}\n{error_trace}")
            return {
                "original_prompt": prompt,
                "improved_prompt": "",
                "provider": provider_name,
                "model": "",
                "success": False,
                "error": str(e),
                "error_trace": error_trace
            }
    
    @staticmethod
    def _generate_prompt_with_provider(text: str, provider_name: str) -> Dict[str, Any]:
        """Generate a prompt from plain English text with a specific provider."""
        try:
            instruction = f"""You are Prompt Perfect, an expert at creating effective prompts for AI systems.

Your task is to analyze the following plain English text and create a detailed, effective prompt:

{text}

Create an effective prompt by:
1. Identifying the main objective and desired output
2. Providing specific instructions and context
3. Including any necessary constraints or requirements
4. Using clear and unambiguous language

Please ONLY return the generated prompt text. DO NOT include any explanations, sections, formatting tags, or additional commentary.
Your entire response should be just the prompt that can be used directly with an AI system."""
            
            # Generate text using the LLM provider
            result = LLMProviderManager.generate_text(instruction, provider_name)
            
            # Just return the raw result as the generated prompt
            generated_prompt = result.strip()
            
            return {
                "original_text": text,
                "generated_prompt": generated_prompt,
                "provider": provider_name,
                "model": LLMProviderManager.get_provider(provider_name).get_model_name(),
                "success": True
            }
        except Exception as e:
            error_trace = traceback.format_exc()
            print(f"Error with provider {provider_name}: {str(e)}\n{error_trace}")
            return {
                "original_text": text,
                "generated_prompt": "",
                "provider": provider_name,
                "model": "",
                "success": False,
                "error": str(e),
                "error_trace": error_trace
            }
    
    @staticmethod
    @cached
    def run(prompt: str, provider_name: str = None) -> Dict[str, Any]:
        """Run the prompt improvement chain with Groq and Ollama as defaults."""
        # If a specific provider is requested, use only that one
        if provider_name:
            return PromptImprovementChain._improve_with_provider(prompt, provider_name)
            
        # Only use Groq and Ollama as default providers
        available_providers = [p for p in PromptImprovementChain.PRIMARY_PROVIDERS if LLMProviderManager.provider_configured(p)]
        print(f"Defaulting to providers: {available_providers}")
        
        results = []
        
        # Run providers in parallel
        with concurrent.futures.ThreadPoolExecutor() as executor:
            futures = {executor.submit(PromptImprovementChain._improve_with_provider, prompt, provider): provider 
                      for provider in available_providers}
            
            for future in concurrent.futures.as_completed(futures):
                provider = futures[future]
                try:
                    result = future.result()
                    results.append(result)
                    print(f"Completed provider: {provider}, success: {result['success']}")
                except Exception as e:
                    print(f"Exception from executor with provider {provider}: {str(e)}")
                    error_trace = traceback.format_exc()
                    results.append({
                        "original_prompt": prompt,
                        "improved_prompt": "",
                        "provider": provider,
                        "model": "",
                        "success": False,
                        "error": str(e),
                        "error_trace": error_trace
                    })
        
        # Collect all results, both successful and failed
        successful_results = [r for r in results if r["success"]]
        failed_results = [r for r in results if not r["success"]]
        
        print(f"Successful results: {len(successful_results)}, Failed results: {len(failed_results)}")
        
        # If we have no successful results, return error
        if not successful_results:
            return {
                "original_prompt": prompt,
                "improved_prompt": "",
                "provider": "None",
                "model": "",
                "all_results": results,
                "failed_results": failed_results
            }
        
        # Return all results, both successful and failed
        return {
            "original_prompt": prompt,
            "all_results": successful_results,
            "failed_results": failed_results
        }
    
    @staticmethod
    @cached
    def generate_prompt(text: str, provider_name: str = None) -> Dict[str, Any]:
        """Generate a prompt from plain English text."""
        # If a specific provider is requested, use only that one
        if provider_name:
            return PromptImprovementChain._generate_prompt_with_provider(text, provider_name)
            
        # Only use Groq and Ollama as default providers
        available_providers = [p for p in PromptImprovementChain.PRIMARY_PROVIDERS if LLMProviderManager.provider_configured(p)]
        print(f"Defaulting to providers: {available_providers}")
        
        results = []
        
        # Run providers in parallel
        with concurrent.futures.ThreadPoolExecutor() as executor:
            futures = {executor.submit(PromptImprovementChain._generate_prompt_with_provider, text, provider): provider 
                      for provider in available_providers}
            
            for future in concurrent.futures.as_completed(futures):
                provider = futures[future]
                try:
                    result = future.result()
                    results.append(result)
                    print(f"Completed provider: {provider}, success: {result['success']}")
                except Exception as e:
                    print(f"Exception from executor with provider {provider}: {str(e)}")
                    error_trace = traceback.format_exc()
                    results.append({
                        "original_text": text,
                        "generated_prompt": "",
                        "provider": provider,
                        "model": "",
                        "success": False,
                        "error": str(e),
                        "error_trace": error_trace
                    })
        
        # Collect all results, both successful and failed
        successful_results = [r for r in results if r["success"]]
        failed_results = [r for r in results if not r["success"]]
        
        print(f"Successful results: {len(successful_results)}, Failed results: {len(failed_results)}")
        
        # If we have no successful results, return error
        if not successful_results:
            return {
                "original_text": text,
                "generated_prompt": "",
                "provider": "None",
                "model": "",
                "all_results": results,
                "failed_results": failed_results
            }
        
        # Return all results, both successful and failed
        return {
            "original_text": text,
            "all_results": successful_results,
            "failed_results": failed_results
        }
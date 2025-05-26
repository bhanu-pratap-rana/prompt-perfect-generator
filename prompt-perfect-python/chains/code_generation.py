# chains/code_generation.py
from typing import Dict, Any
from llm_providers import LLMProviderManager
from utils.cache import cached

class CodeGenerationChain:
    """Chain for generating code from requirements."""
    
    @staticmethod
    @cached
    def run(requirements: str, language: str, provider_name: str = None) -> Dict[str, Any]:
        """Run the code generation chain."""
        instruction = f"""Generate code based on the following requirements:
        
        Requirements: {requirements}
        Language: {language}
        
        Provide clean, well-commented code that follows best practices.
        Include explanations of key components and any relevant imports or setup.
        Format the code in a code block with the appropriate language tag."""
        
        # Generate text using the LLM provider
        result = LLMProviderManager.generate_text(instruction, provider_name)
        
        # Extract the code from the result
        code = result
        explanation = ""
        
        # If the result contains markdown code blocks, extract them
        if "```" in result:
            parts = result.split("```")
            explanation = parts[0].strip()
            code_parts = []
            
            for i in range(1, len(parts), 2):
                if i < len(parts):
                    # Remove language identifier if present
                    code_part = parts[i]
                    if code_part and "\n" in code_part:
                        first_line = code_part.split("\n", 1)[0].strip()
                        if first_line and not first_line.startswith("#") and not first_line.startswith("//"):
                            # Likely a language identifier, remove it
                            code_part = code_part.split("\n", 1)[1]
                    code_parts.append(code_part)
                    
                    # Add any text between code blocks to the explanation
                    if i + 1 < len(parts):
                        explanation += "\n\n" + parts[i + 1].strip()
            
            code = "\n\n".join(code_parts).strip()
        
        return {
            "requirements": requirements,
            "language": language,
            "code": code,
            "explanation": explanation,
            "provider": provider_name or LLMProviderManager.get_provider().get_name(),
            "model": LLMProviderManager.get_provider(provider_name).get_model_name()
        }
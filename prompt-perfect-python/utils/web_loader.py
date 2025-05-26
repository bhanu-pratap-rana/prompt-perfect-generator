# utils/web_loader.py
import requests
from bs4 import BeautifulSoup
from typing import Dict, Any, List, Optional
from utils.cache import cached

class WebLoader:
    """Utility for loading and processing web content."""
    
    @cached
    def load_url(self, url: str) -> Dict[str, Any]:
        """Load content from a URL."""
        try:
            # Send a GET request
            headers = {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
            }
            response = requests.get(url, headers=headers, timeout=10)
            response.raise_for_status()
            
            # Parse the HTML
            soup = BeautifulSoup(response.text, "lxml")
            
            # Extract title
            title = soup.title.string if soup.title else ""
            
            # Extract main content
            # Try to find the main content by looking for common content container elements
            main_content = ""
            
            # Look for article, main, or content divs
            content_elements = soup.find_all(["article", "main", "div"], class_=lambda c: c and any(x in str(c).lower() for x in ["content", "article", "main"]))
            
            if content_elements:
                # Use the first content element found
                main_content = content_elements[0].get_text(separator="\n", strip=True)
            else:
                # If no content elements found, use the body
                body = soup.find("body")
                if body:
                    main_content = body.get_text(separator="\n", strip=True)
                else:
                    main_content = soup.get_text(separator="\n", strip=True)
            
            # Extract all text
            all_text = soup.get_text(separator="\n", strip=True)
            
            return {
                "url": url,
                "title": title,
                "main_content": main_content,
                "all_text": all_text,
                "html": response.text,
                "status_code": response.status_code
            }
        except Exception as e:
            return {
                "url": url,
                "error": str(e),
                "status_code": getattr(response, "status_code", 0) if 'response' in locals() else 0,
                "title": "",
                "main_content": "",
                "all_text": "",
                "html": ""
            }
    
    def extract_text(self, url: str) -> str:
        """Extract readable text from a URL."""
        result = self.load_url(url)
        if "error" in result:
            return f"Error loading {url}: {result['error']}"
        return result["main_content"] or result["all_text"]
    
    def get_title(self, url: str) -> str:
        """Get the title of a webpage."""
        result = self.load_url(url)
        if "error" in result:
            return ""
        return result["title"]

# Initialize a global instance
web_loader = WebLoader()
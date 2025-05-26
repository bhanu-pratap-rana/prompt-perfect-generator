import os
import json
import requests
from dotenv import load_dotenv
import time

# Load environment variables
load_dotenv()

# Get API keys and configurations
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
GROQ_API_BASE_URL = os.getenv("GROQ_API_BASE_URL", "https://api.groq.com/openai/v1")

OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "deepseek-r1:14b")
OLLAMA_API_BASE_URL = os.getenv("OLLAMA_API_BASE_URL", "http://127.0.0.1:11434/v1")
OLLAMA_BASE_URL = OLLAMA_API_BASE_URL.split('/v1')[0]  # Remove /v1 if present

def test_groq():
    """Test Groq API connection."""
    print("\n========== TESTING GROQ ==========")
    url = f"{GROQ_API_BASE_URL}/chat/completions"
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }
    data = {
        "model": GROQ_MODEL,
        "messages": [{"role": "user", "content": "Hello, can you help me improve a prompt?"}]
    }
    
    print(f"Testing Groq with model: {GROQ_MODEL}")
    print(f"API URL: {url}")
    
    try:
        r = requests.post(url, headers=headers, json=data, timeout=20)
        print(f"Status code: {r.status_code}")
        
        if r.status_code == 200:
            response = r.json()
            print("✅ Groq API call succeeded!")
            print(f"Model: {response.get('model', 'Unknown')}")
            print(f"Response: {response.get('choices', [{}])[0].get('message', {}).get('content', '')[:100]}...")
            return True
        else:
            print(f"❌ Groq API call failed with status {r.status_code}")
            print(f"Error: {r.text}")
            return False
    except Exception as e:
        print(f"❌ Groq API call failed with exception: {str(e)}")
        return False

def test_ollama_models():
    """List available Ollama models."""
    print("\n========== TESTING OLLAMA MODELS ==========")
    url = f"{OLLAMA_BASE_URL}/api/tags"
    
    print(f"Checking available models at: {url}")
    
    try:
        r = requests.get(url, timeout=5)
        print(f"Status code: {r.status_code}")
        
        if r.status_code == 200:
            models = r.json().get("models", [])
            print("✅ Ollama models list call succeeded!")
            print(f"Available models: {[model.get('name') for model in models]}")
            
            # Check if our model is in the list
            model_names = [model.get('name') for model in models]
            if OLLAMA_MODEL in model_names:
                print(f"✅ Model {OLLAMA_MODEL} is available")
            else:
                # Check if base model name (without version) is available
                base_model = OLLAMA_MODEL.split(':')[0]
                matching_models = [name for name in model_names if name.startswith(base_model)]
                if matching_models:
                    print(f"⚠️ Model {OLLAMA_MODEL} not found exactly, but similar models exist: {matching_models}")
                else:
                    print(f"❌ Model {OLLAMA_MODEL} not found")
            return True
        else:
            print(f"❌ Ollama models list call failed with status {r.status_code}")
            print(f"Error: {r.text}")
            return False
    except Exception as e:
        print(f"❌ Ollama models list call failed with exception: {str(e)}")
        return False

def test_ollama_chat_v1():
    """Test Ollama chat completions using /v1 endpoint (OpenAI-like)."""
    print("\n========== TESTING OLLAMA CHAT COMPLETIONS (V1) ==========")
    url = f"{OLLAMA_API_BASE_URL}/chat/completions"
    
    data = {
        "model": OLLAMA_MODEL,
        "messages": [{"role": "user", "content": "Hello, can you help me improve a prompt?"}]
    }
    
    print(f"Testing Ollama chat with model: {OLLAMA_MODEL}")
    print(f"API URL: {url}")
    print(f"Request data: {json.dumps(data, indent=2)}")
    
    try:
        r = requests.post(url, json=data, timeout=20)
        print(f"Status code: {r.status_code}")
        
        if r.status_code == 200:
            print("✅ Ollama chat API call succeeded!")
            response = r.json()
            print(f"Response: {response.get('choices', [{}])[0].get('message', {}).get('content', '')[:100]}...")
            return True
        else:
            print(f"❌ Ollama chat API call failed with status {r.status_code}")
            print(f"Error: {r.text}")
            return False
    except Exception as e:
        print(f"❌ Ollama chat API call failed with exception: {str(e)}")
        return False

def test_ollama_generate():
    """Test Ollama using the direct /api/generate endpoint."""
    print("\n========== TESTING OLLAMA GENERATE ==========")
    url = f"{OLLAMA_BASE_URL}/api/generate"
    
    data = {
        "model": OLLAMA_MODEL,
        "prompt": "Hello, can you help me improve a prompt?"
    }
    
    print(f"Testing Ollama generate with model: {OLLAMA_MODEL}")
    print(f"API URL: {url}")
    print(f"Request data: {json.dumps(data, indent=2)}")
    
    try:
        r = requests.post(url, json=data, timeout=20)
        print(f"Status code: {r.status_code}")
        
        if r.status_code == 200:
            print("✅ Ollama generate API call succeeded!")
            try:
                response = r.json()
                print(f"Response: {response.get('response', '')[:100]}...")
            except json.JSONDecodeError as e:
                print(f"⚠️ Could not parse JSON response: {str(e)}")
                print(f"Raw response: {r.text[:200]}...")
            return True
        else:
            print(f"❌ Ollama generate API call failed with status {r.status_code}")
            print(f"Error: {r.text}")
            return False
    except Exception as e:
        print(f"❌ Ollama generate API call failed with exception: {str(e)}")
        return False

def test_ollama_completions():
    """Test Ollama using the /api/completions endpoint."""
    print("\n========== TESTING OLLAMA COMPLETIONS ==========")
    url = f"{OLLAMA_BASE_URL}/api/completions"
    
    data = {
        "model": OLLAMA_MODEL,
        "prompt": "Hello, can you help me improve a prompt?",
        "stream": False
    }
    
    print(f"Testing Ollama completions with model: {OLLAMA_MODEL}")
    print(f"API URL: {url}")
    print(f"Request data: {json.dumps(data, indent=2)}")
    
    try:
        r = requests.post(url, json=data, timeout=20)
        print(f"Status code: {r.status_code}")
        
        if r.status_code == 200:
            print("✅ Ollama completions API call succeeded!")
            try:
                response = r.json()
                print(f"Response: {response.get('choices', [{}])[0].get('text', '')[:100]}...")
            except json.JSONDecodeError as e:
                print(f"⚠️ Could not parse JSON response: {str(e)}")
                print(f"Raw response: {r.text[:200]}...")
            return True
        else:
            print(f"❌ Ollama completions API call failed with status {r.status_code}")
            print(f"Error: {r.text}")
            return False
    except Exception as e:
        print(f"❌ Ollama completions API call failed with exception: {str(e)}")
        return False

if __name__ == "__main__":
    print("\n=================================================")
    print("TESTING GROQ AND OLLAMA MODELS")
    print("=================================================")
    print(f"Timestamp: {time.strftime('%Y-%m-%d %H:%M:%S')}")
    
    # Test Groq
    groq_success = test_groq()
    
    # Test Ollama
    models_success = test_ollama_models()
    chat_success = test_ollama_chat_v1()
    generate_success = test_ollama_generate()  
    completions_success = test_ollama_completions()
    
    # Summary
    print("\n=================================================")
    print("TEST RESULTS SUMMARY")
    print("=================================================")
    print(f"Groq API: {'✅ PASSED' if groq_success else '❌ FAILED'}")
    print(f"Ollama Models List: {'✅ PASSED' if models_success else '❌ FAILED'}")
    print(f"Ollama Chat Completions: {'✅ PASSED' if chat_success else '❌ FAILED'}")
    print(f"Ollama Generate: {'✅ PASSED' if generate_success else '❌ FAILED'}")
    print(f"Ollama Completions: {'✅ PASSED' if completions_success else '❌ FAILED'}")
    
    # Recommendations based on test results
    print("\n=================================================")
    print("RECOMMENDATIONS")
    print("=================================================")
    
    if not models_success:
        print("❌ The Ollama server doesn't seem to be running. Start it first.")
    elif not any([chat_success, generate_success, completions_success]):
        print("❌ Ollama is running but all API endpoints failed. Check the model name and Ollama version.")
    elif generate_success:
        print("✅ Use the /api/generate endpoint for Ollama in your application.")
        print("   Update your code to use this endpoint instead of the chat API.")
    elif completions_success:
        print("✅ Use the /api/completions endpoint for Ollama in your application.")
    elif chat_success:
        print("✅ Use the /v1/chat/completions endpoint for Ollama in your application.")
    
    if groq_success:
        print("✅ Groq API is working correctly.")
    else:
        print("❌ Groq API is not working. Check your API key and model name.") 
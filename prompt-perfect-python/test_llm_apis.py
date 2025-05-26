import os
import requests
from dotenv import load_dotenv

load_dotenv()

def test_groq():
    key = os.getenv("GROQ_API_KEY")
    model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
    url = os.getenv("GROQ_API_BASE_URL", "https://api.groq.com/openai/v1") + "/chat/completions"
    headers = {
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json"
    }
    data = {
        "model": model,
        "messages": [{"role": "user", "content": "Hello"}]
    }
    try:
        r = requests.post(url, headers=headers, json=data, timeout=10)
        if r.status_code == 200:
            print("✅ Groq: Success")
        else:
            print(f"❌ Groq: {r.status_code} - {r.text}")
    except Exception as e:
        print(f"❌ Groq: Exception - {e}")

def test_gemini():
    key = os.getenv("GEMINI_API_KEY")
    model = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
    base_url = os.getenv("GEMINI_API_BASE_URL", "https://generativelanguage.googleapis.com/v1beta2")
    url = f"{base_url}/models/{model}:generateContent?key={key}"
    headers = {"Content-Type": "application/json"}
    data = {
        "contents": [
            {"parts": [{"text": "Hello"}]}
        ]
    }
    try:
        r = requests.post(url, headers=headers, json=data, timeout=10)
        if r.status_code == 200:
            print("✅ Gemini: Success")
        else:
            print(f"❌ Gemini: {r.status_code} - {r.text}")
    except Exception as e:
        print(f"❌ Gemini: Exception - {e}")

def test_cohere():
    key = os.getenv("COHERE_API_KEY")
    model = os.getenv("COHERE_MODEL", "command-a-03-2025")
    url = os.getenv("COHERE_API_BASE_URL", "https://api.cohere.com/v2") + "/chat"
    headers = {
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json"
    }
    data = {
        "model": model,
        "message": "Hello"
    }
    try:
        r = requests.post(url, headers=headers, json=data, timeout=10)
        if r.status_code == 200:
            print("✅ Cohere: Success")
        else:
            print(f"❌ Cohere: {r.status_code} - {r.text}")
    except Exception as e:
        print(f"❌ Cohere: Exception - {e}")

def test_openrouter():
    key = os.getenv("OPENROUTER_API_KEY")
    model = os.getenv("OPENROUTER_MODEL", "mistral-7b")
    url = os.getenv("OPENROUTER_API_BASE_URL", "https://openrouter.ai/api/v1") + "/chat/completions"
    headers = {
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json"
    }
    data = {
        "model": model,
        "messages": [{"role": "user", "content": "Hello"}]
    }
    try:
        r = requests.post(url, headers=headers, json=data, timeout=10)
        if r.status_code == 200:
            print("✅ OpenRouter: Success")
        else:
            print(f"❌ OpenRouter: {r.status_code} - {r.text}")
    except Exception as e:
        print(f"❌ OpenRouter: Exception - {e}")

def test_ollama():
    base_url = os.getenv("OLLAMA_API_BASE_URL", "http://127.0.0.1:11434/v1")
    model = os.getenv("OLLAMA_MODEL", "deepseek-r1:14b")
    url = base_url.rstrip("/") + "/chat/completions"
    data = {
        "model": model,
        "messages": [{"role": "user", "content": "Hello"}]
    }
    try:
        r = requests.post(url, json=data, timeout=10)
        if r.status_code == 200:
            print("✅ Ollama: Success")
        else:
            print(f"❌ Ollama: {r.status_code} - {r.text}")
    except Exception as e:
        print(f"❌ Ollama: Exception - {e}")

if __name__ == "__main__":
    print("Testing LLM API keys and models...\n")
    test_groq()
    test_gemini()
    test_cohere()
    test_openrouter()
    test_ollama()
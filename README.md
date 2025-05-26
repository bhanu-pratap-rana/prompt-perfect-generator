# Prompt Perfect

An AI-powered prompt engineering assistant browser extension built with LangChain that helps users optimize their prompts for various AI models.

## 🚀 Features

- **Multi-Provider Support**: Works with OpenAI, Groq, Cohere, Google Gemini, and Ollama
- **Real-time Prompt Optimization**: Enhance your prompts using advanced AI techniques
- **Browser Extension**: Seamlessly integrate with any web application
- **LangChain Integration**: Leverage the power of LangChain for prompt engineering
- **Python Backend**: Robust Python backend for advanced prompt processing

## 🛠️ Tech Stack

### Frontend (Browser Extension)
- **Manifest V3** - Modern Chrome extension architecture
- **JavaScript** - Core extension logic
- **Webpack** - Module bundling and build process
- **HTML/CSS** - User interface

### Backend (Python)
- **LangChain** - AI framework for prompt engineering
- **Streamlit** - Web interface for advanced features
- **Multiple LLM Providers**:
  - OpenAI GPT models
  - Groq
  - Cohere
  - Google Gemini
  - Ollama (local models)

## 📁 Project Structure

```
extension/
├── src/                    # Extension source code
│   ├── background/         # Service worker scripts
│   ├── content/           # Content scripts
│   ├── popup/             # Extension popup UI
│   └── utils/             # Utility functions
├── prompt-perfect-python/  # Python backend
│   ├── chains/            # LangChain implementations
│   ├── llm_providers/     # LLM provider configurations
│   ├── utils/             # Python utilities
│   └── cache/             # Caching system
├── dist/                  # Built extension files
├── manifest.json          # Extension manifest
├── package.json           # Node.js dependencies
└── config.js             # Webpack configuration
```

## 🚀 Installation

### Prerequisites
- Node.js (v14 or higher)
- Python 3.8+
- Chrome/Chromium browser

### Browser Extension Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/bhanu-pratap-rana/prompt-perfect-generator.git
   cd prompt-perfect-generator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the extension**
   ```bash
   npm run build
   ```

4. **Load in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked" and select the `dist` folder

### Python Backend Setup

1. **Navigate to Python directory**
   ```bash
   cd prompt-perfect-python
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install Python dependencies**
   ```bash
   pip install -r requirements.txt
   ```

## ⚙️ Configuration

### API Keys Setup

Create a `.env` file in the `prompt-perfect-python` directory:

```env
OPENAI_API_KEY=your_openai_api_key
GROQ_API_KEY=your_groq_api_key
COHERE_API_KEY=your_cohere_api_key
GOOGLE_API_KEY=your_google_api_key
```

### Supported LLM Providers

- **OpenAI**: GPT-3.5, GPT-4, GPT-4 Turbo
- **Groq**: Llama 2, Mixtral, Gemma
- **Cohere**: Command, Command Light
- **Google**: Gemini Pro, Gemini Pro Vision
- **Ollama**: Local models (Llama 2, Code Llama, etc.)

## 🎯 Usage

### Browser Extension

1. **Click the extension icon** in your browser toolbar
2. **Select your preferred AI provider** from the dropdown
3. **Enter your prompt** in the text area
4. **Click "Optimize Prompt"** to enhance your prompt
5. **Copy the optimized prompt** and use it in your AI application

### Python Backend

1. **Start the Streamlit app**
   ```bash
   cd prompt-perfect-python
   streamlit run app.py
   ```

2. **Access the web interface** at `http://localhost:8501`

## 🧪 Development

### Available Scripts

- `npm run build` - Build the extension for production
- `npm run dev` - Build in development mode with watch
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run end-to-end tests
- `npm run lint` - Run ESLint

### Testing

The project includes comprehensive testing:

- **Unit Tests**: Jest for JavaScript testing
- **E2E Tests**: Playwright for browser automation testing
- **Python Tests**: pytest for backend testing

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [LangChain](https://langchain.com/) for the powerful AI framework
- [OpenAI](https://openai.com/) for GPT models
- [Groq](https://groq.com/) for fast inference
- [Cohere](https://cohere.com/) for language models
- [Google](https://ai.google.dev/) for Gemini models

## 📧 Contact

**Bhanu Pratap Rana** - [GitHub Profile](https://github.com/bhanu-pratap-rana)

Project Link: [https://github.com/bhanu-pratap-rana/prompt-perfect-generator](https://github.com/bhanu-pratap-rana/prompt-perfect-generator)

---

⭐ Star this repository if you find it helpful! 
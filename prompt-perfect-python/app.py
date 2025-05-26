# app.py
import streamlit as st
from llm_providers import LLMProviderManager
from chains import ChainManager
from utils.config import Config
from utils.cache import clear_cache, get_cache_stats
import time
import json
import uuid
import re

# Set page config
st.set_page_config(
    page_title="Prompt Perfect",
    page_icon="✨",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Initialize session state for copied text
if 'copied_text' not in st.session_state:
    st.session_state.copied_text = None

# Custom CSS
st.markdown("""
<style>
    .main-header {
        font-size: 2.5rem;
        color: #8c52ff;
        margin-bottom: 0;
    }
    .subheader {
        font-size: 1.1rem;
        color: #666;
        margin-top: 0;
        margin-bottom: 2rem;
    }
    .provider-info {
        font-size: 0.8rem;
        color: #888;
        font-style: italic;
    }
    .result-container {
        background-color: #f8f9fa;
        padding: 1.5rem;
        border-radius: 0.5rem;
        border: 1px solid #e9ecef;
    }
    .improved-prompt {
        background-color: #f0ebff;
        padding: 1rem;
        border-radius: 0.3rem;
        border-left: 4px solid #8c52ff;
        margin-bottom: 1rem;
    }
    .error-container {
        background-color: #fff5f5;
        padding: 1rem;
        border-radius: 0.3rem;
        border-left: 4px solid #ff5252;
        margin-bottom: 1rem;
    }
    .model-result {
        margin-bottom: 2rem;
        padding: 1.2rem;
        border-radius: 0.5rem;
        background-color: #f9f9f9;
        border: 1px solid #e0e0e0;
    }
    .model-header {
        font-size: 1.2rem;
        font-weight: bold;
        margin-bottom: 0.5rem;
    }
    .stButton button {
        color: white !important;
        background-color: #8c52ff !important;
        border-radius: 4px !important;
        padding: 0.5rem 1rem !important;
    }
    button[data-testid="baseButton-secondary"] {
        background-color: transparent !important;
        color: #8c52ff !important;
        border: 1px solid #8c52ff !important;
    }
    .copied-text-area {
        position: fixed;
        top: -9999px;
        left: -9999px;
        z-index: -1;
        opacity: 0;
        width: 1px;
        height: 1px;
    }
    .analysis-container {
        background-color: #edf7fd;
        padding: 1rem;
        border-radius: 0.3rem;
        border-left: 4px solid #4299e1;
        margin-top: 1rem;
        margin-bottom: 1.5rem;
    }
    .analysis-title {
        font-weight: bold;
        color: #2c5282;
        margin-bottom: 0.5rem;
    }
</style>
""", unsafe_allow_html=True)

# Function to create a simple button for copying
def create_copy_button(text, button_key, button_text="Copy Prompt"):
    if st.button(button_text, key=button_key):
        st.session_state.copied_text = text
        st.success("✓ Copied to clipboard!")
        # Create a hidden textarea with the text for easy copying
        st.markdown(f"""
        <textarea class="copied-text-area" id="copied-text-area">{text}</textarea>
        <script>
            const textArea = document.getElementById('copied-text-area');
            textArea.select();
            document.execCommand('copy');
        </script>
        """, unsafe_allow_html=True)
        return True
    return False

# Function to analyze prompt quality
def analyze_prompt(prompt_text):
    # Simple prompt analysis rules
    analysis = []
    
    # Check length
    words = len(prompt_text.split())
    if words < 20:
        analysis.append("⚠️ The prompt is quite short. Consider adding more details for better results.")
    elif words > 100:
        analysis.append("ℹ️ The prompt is quite detailed, which is good for complex tasks.")
    
    # Check for specificity indicators
    specificity_markers = ['specific', 'exactly', 'precisely', 'in detail', 'step by step']
    has_specificity = any(marker in prompt_text.lower() for marker in specificity_markers)
    if not has_specificity:
        analysis.append("💡 Consider adding more specific instructions or constraints.")
    
    # Check for examples
    if 'example' in prompt_text.lower() or 'for instance' in prompt_text.lower():
        analysis.append("✅ Good use of examples to clarify your request.")
    else:
        analysis.append("💡 Consider adding examples to make your expectations clearer.")
    
    # Check for question clarity
    question_marks = prompt_text.count('?')
    if question_marks > 3:
        analysis.append("⚠️ Multiple questions detected. Consider focusing on one main request per prompt.")
    
    # Check for formatting instructions
    formatting_terms = ['format', 'structure', 'organize', 'layout', 'bullet points', 'numbered list']
    has_formatting = any(term in prompt_text.lower() for term in formatting_terms)
    if not has_formatting:
        analysis.append("💡 Consider specifying your preferred output format/structure.")
    
    return analysis

# Title and description
st.markdown('<h1 class="main-header">✨ Prompt Perfect</h1>', unsafe_allow_html=True)
st.markdown('<p class="subheader">AI-powered prompt engineering assistant</p>', unsafe_allow_html=True)

# Sidebar
st.sidebar.header("Settings")

# Provider selection (for Extract Content and Generate Code tabs)
available_providers = LLMProviderManager.get_configured_providers()
if not available_providers:
    st.sidebar.error("No LLM providers are configured. Please check your .env file.")
else:
    default_provider = Config.get_default_provider()
    selected_provider = st.sidebar.selectbox(
        "Select LLM Provider (Extract & Generate)",
        available_providers,
        index=available_providers.index(default_provider) if default_provider in available_providers else 0
    )
    
    # Show provider information
    provider = LLMProviderManager.get_provider(selected_provider)
    st.sidebar.markdown(f"**Model:** {provider.get_model_name()}")

# Cache management
st.sidebar.header("Cache Management")
cache_stats = get_cache_stats()
st.sidebar.markdown(f"Cache size: {cache_stats['size']} items")
st.sidebar.markdown(f"Cache hits: {cache_stats['hits']}")
st.sidebar.markdown(f"Cache misses: {cache_stats['misses']}")
if st.sidebar.button("Clear Cache"):
    clear_cache()
    st.sidebar.success("Cache cleared!")

# Tabs for different features
tab1, tab2, tab3 = st.tabs(["Prompt Engineering", "Extract Content", "Generate Code"])

# Tab 1: Prompt Engineering (Improve Prompt and Generate Prompt)
with tab1:
    st.header("Prompt Engineering")
    
    # Add radio buttons for the two options
    prompt_option = st.radio(
        "Select Option",
        ["Improve Prompt", "Generate Prompt"],
        horizontal=True
    )
    
    if prompt_option == "Improve Prompt":
        st.markdown("This feature uses multiple LLM providers to improve your existing prompt, giving you different perspectives.")
        prompt = st.text_area("Enter your prompt", height=150, 
                            placeholder="Enter a prompt you want to improve...")
        
        show_analysis = st.checkbox("Show prompt analysis", value=True)
        
        if st.button("Improve Prompt", key="improve_btn"):
            if not prompt:
                st.error("Please enter a prompt to improve")
            else:
                with st.spinner("Improving prompt with multiple models..."):
                    try:
                        start_time = time.time()
                        result = ChainManager.improve_prompt(prompt)  # No specific provider, use multiple
                        elapsed_time = time.time() - start_time
                        
                        # Display results from each provider
                        if "all_results" in result:
                            num_results = len(result["all_results"])
                            st.markdown(f"### Results from {num_results} {'model' if num_results == 1 else 'models'}")
                            st.markdown(f"<p class='provider-info'>Completed in {elapsed_time:.2f}s</p>", unsafe_allow_html=True)
                            
                            # Display input prompt analysis if requested
                            if show_analysis:
                                input_analysis = analyze_prompt(prompt)
                                if input_analysis:
                                    st.markdown("<div class='analysis-container'><div class='analysis-title'>Input Prompt Analysis:</div><ul>" + 
                                                "".join([f"<li>{point}</li>" for point in input_analysis]) + 
                                                "</ul></div>", unsafe_allow_html=True)
                            
                            # Display all results directly
                            if num_results > 0:
                                for i, provider_result in enumerate(result["all_results"]):
                                    # Model header
                                    st.markdown(f"""<div class="model-header">{provider_result['provider'].upper()} ({provider_result['model']})</div>""", unsafe_allow_html=True)
                                    # Improved prompt content
                                    st.markdown(f"""<div class="improved-prompt">{provider_result['improved_prompt']}</div>""", unsafe_allow_html=True)
                                    
                                    # Copy button
                                    copy_key = f"copy_improved_{i}_{uuid.uuid4().hex[:6]}"
                                    create_copy_button(provider_result['improved_prompt'], copy_key)
                                    
                                    # Show analysis of improved prompt if requested
                                    if show_analysis:
                                        improved_analysis = analyze_prompt(provider_result['improved_prompt'])
                                        if improved_analysis:
                                            st.markdown("<div class='analysis-container'><div class='analysis-title'>Improved Prompt Analysis:</div><ul>" + 
                                                        "".join([f"<li>{point}</li>" for point in improved_analysis]) + 
                                                        "</ul></div>", unsafe_allow_html=True)
                            
                            # Display failed providers if any
                            if "failed_results" in result and result["failed_results"]:
                                st.markdown("### Failed Providers")
                                for fail_result in result["failed_results"]:
                                    st.markdown(f'<div class="error-container">'
                                            f'<strong>{fail_result["provider"].capitalize()}</strong>: {fail_result["error"]}'
                                            f'</div>', unsafe_allow_html=True)
                        else:
                            # Fallback for single result (if using a specific provider)
                            st.markdown(f'<p class="provider-info">Generated with {result["provider"]} ({result["model"]}) in {elapsed_time:.2f}s</p>', unsafe_allow_html=True)
                            
                            st.markdown(f"""<div class="model-header">{result['provider'].upper()} ({result['model']})</div>""", unsafe_allow_html=True)
                            st.markdown(f"""<div class="improved-prompt">{result['improved_prompt']}</div>""", unsafe_allow_html=True)
                            
                            copy_key = f"copy_improved_single_{uuid.uuid4().hex[:6]}"
                            create_copy_button(result['improved_prompt'], copy_key)
                        
                    except Exception as e:
                        st.error(f"Error improving prompt: {str(e)}")
                        # Show detailed error for debugging
                        with st.expander("Error details"):
                            st.error(str(e))
                            import traceback
                            st.code(traceback.format_exc())
    
    else:  # Generate Prompt
        st.markdown("This feature uses multiple LLM providers to generate a complete prompt from your plain English description.")
        text = st.text_area("Describe what you need a prompt for", height=150, 
                          placeholder="Describe in plain English what you want to accomplish...")
        
        show_analysis = st.checkbox("Show prompt analysis", value=True)
        
        if st.button("Generate Prompt", key="generate_btn"):
            if not text:
                st.error("Please enter a description")
            else:
                with st.spinner("Generating prompt with multiple models..."):
                    try:
                        start_time = time.time()
                        result = ChainManager.generate_prompt(text)  # No specific provider, use multiple
                        elapsed_time = time.time() - start_time
                        
                        # Display results from each provider
                        if "all_results" in result:
                            num_results = len(result["all_results"])
                            st.markdown(f"### Results from {num_results} {'model' if num_results == 1 else 'models'}")
                            st.markdown(f"<p class='provider-info'>Completed in {elapsed_time:.2f}s</p>", unsafe_allow_html=True)
                            
                            # Display input text analysis if requested
                            if show_analysis:
                                input_analysis = analyze_prompt(text)
                                if input_analysis:
                                    st.markdown("<div class='analysis-container'><div class='analysis-title'>Input Description Analysis:</div><ul>" + 
                                                "".join([f"<li>{point}</li>" for point in input_analysis]) + 
                                                "</ul></div>", unsafe_allow_html=True)
                            
                            # Display all results directly
                            if num_results > 0:
                                for i, provider_result in enumerate(result["all_results"]):
                                    st.markdown(f"""<div class="model-header">{provider_result['provider'].upper()} ({provider_result['model']})</div>""", unsafe_allow_html=True)
                                    st.markdown(f"""<div class="improved-prompt">{provider_result['generated_prompt']}</div>""", unsafe_allow_html=True)
                                    
                                    # Copy button
                                    copy_key = f"copy_generated_{i}_{uuid.uuid4().hex[:6]}"
                                    create_copy_button(provider_result['generated_prompt'], copy_key)
                                    
                                    # Show analysis of generated prompt if requested
                                    if show_analysis:
                                        generated_analysis = analyze_prompt(provider_result['generated_prompt'])
                                        if generated_analysis:
                                            st.markdown("<div class='analysis-container'><div class='analysis-title'>Generated Prompt Analysis:</div><ul>" + 
                                                        "".join([f"<li>{point}</li>" for point in generated_analysis]) + 
                                                        "</ul></div>", unsafe_allow_html=True)
                            
                            # Display failed providers if any
                            if "failed_results" in result and result["failed_results"]:
                                st.markdown("### Failed Providers")
                                for fail_result in result["failed_results"]:
                                    st.markdown(f'<div class="error-container">'
                                            f'<strong>{fail_result["provider"].capitalize()}</strong>: {fail_result["error"]}'
                                            f'</div>', unsafe_allow_html=True)
                        else:
                            # Fallback for single result (if using a specific provider)
                            st.markdown(f'<p class="provider-info">Generated with {result["provider"]} ({result["model"]}) in {elapsed_time:.2f}s</p>', unsafe_allow_html=True)
                            
                            st.markdown(f"""<div class="model-header">{result['provider'].upper()} ({result['model']})</div>""", unsafe_allow_html=True)
                            st.markdown(f"""<div class="improved-prompt">{result['generated_prompt']}</div>""", unsafe_allow_html=True)
                            
                            copy_key = f"copy_generated_single_{uuid.uuid4().hex[:6]}"
                            create_copy_button(result['generated_prompt'], copy_key)
                        
                    except Exception as e:
                        st.error(f"Error generating prompt: {str(e)}")
                        # Show detailed error for debugging
                        with st.expander("Error details"):
                            st.error(str(e))
                            import traceback
                            st.code(traceback.format_exc())

# Tab 2: Extract Content
with tab2:
    st.header("Extract Content")
    url = st.text_input("Enter URL", placeholder="https://example.com")
    
    if st.button("Extract & Analyze", key="extract_btn"):
        if not url:
            st.error("Please enter a URL")
        else:
            with st.spinner("Extracting and analyzing content..."):
                try:
                    start_time = time.time()
                    result = ChainManager.extract_content(url, selected_provider)
                    elapsed_time = time.time() - start_time
                    
                    st.markdown(f'<p class="provider-info">Generated with {result["provider"]} ({result["model"]}) in {elapsed_time:.2f}s</p>', unsafe_allow_html=True)
                    
                    st.markdown("### Content Summary")
                    st.markdown(f'<div class="result-container">{result["summary"]}</div>', unsafe_allow_html=True)
                    
                    st.markdown(f"Source: [{result['title']}]({url})")
                    
                except Exception as e:
                    st.error(f"Error extracting content: {str(e)}")
                    # Show detailed error for debugging
                    with st.expander("Error details"):
                        st.error(str(e))
                        import traceback
                        st.code(traceback.format_exc())

# Tab 3: Generate Code
with tab3:
    st.header("Generate Code")
    requirements = st.text_area("Describe the code you want to generate", height=150,
                             placeholder="Describe what you want the code to do...")
    
    languages = ["Python", "JavaScript", "TypeScript", "HTML/CSS", "Java", "C#", "PHP", "Ruby", "Go", "Rust", "Swift"]
    language = st.selectbox("Select Language", languages)
    
    if st.button("Generate Code", key="generate_code_btn"):
        if not requirements:
            st.error("Please enter requirements for the code")
        else:
            with st.spinner("Generating code..."):
                try:
                    start_time = time.time()
                    result = ChainManager.generate_code(requirements, language, selected_provider)
                    elapsed_time = time.time() - start_time
                    
                    st.markdown(f'<p class="provider-info">Generated with {result["provider"]} ({result["model"]}) in {elapsed_time:.2f}s</p>', unsafe_allow_html=True)
                    
                    st.markdown("### Generated Code")
                    code_text = result["code"]
                    st.code(code_text, language=language.lower().split("/")[0])
                    
                    # Add copy button
                    copy_key = f"copy_code_{uuid.uuid4().hex[:6]}"
                    create_copy_button(code_text, copy_key, "Copy Code")
                    
                except Exception as e:
                    st.error(f"Error generating code: {str(e)}")
                    # Show detailed error for debugging
                    with st.expander("Error details"):
                        st.error(str(e))
                        import traceback
                        st.code(traceback.format_exc())

# Footer
st.markdown("---")
st.markdown("Made with ❤️ using LangChain")
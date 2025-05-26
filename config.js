// webpack.config.js
const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');
const webpack = require('webpack');
const DotenvPlugin = require('dotenv-webpack');

module.exports = {
  mode: 'development',
  entry: {
    'background/service-worker': './src/background/service-worker.js',
    'content/content-script': './src/content/content-script.js',
    'popup/popup': './src/popup/popup.js'
  },
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].js',
    clean: true
  },
  plugins: [
    new CopyPlugin({
      patterns: [
        { from: 'manifest.json', to: 'manifest.json' },
        { from: 'prompt-perfect/public', to: '' },
        { from: 'src/popup/popup.html', to: 'popup/popup.html' },
        { from: 'src/popup/popup.css', to: 'popup/popup.css' }
      ],
    }),
    new DotenvPlugin({
      systemvars: true
    }),
    new webpack.DefinePlugin({
      // Hardcoded environment variables since .env is blocked
      'process.env': JSON.stringify({
        GROQ_API_BASE_URL: 'https://api.groq.com/openai/v1',
        GROQ_API_KEY: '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',
        GROQ_MODEL: 'llama-3.3-70b-versatile',
        
        GEMINI_API_BASE_URL: 'https://generativelanguage.googleapis.com/v1beta2',
        GEMINI_API_KEY: 'AIzaSyAB-P17IWwBV0WbH1JCpI4cGvJa95CJIwA',
        GEMINI_MODEL: 'gemini-1.5-flash',
        
        COHERE_API_BASE_URL: 'https://api.cohere.com/v2',
        COHERE_API_KEY: 'ocTDFAg5wFqtddTvbo1kRZ9jjOLFvXjziCQjj1OFv',
        COHERE_MODEL: 'command-a-03-2025',
        
        OPENROUTER_API_BASE_URL: 'https://openrouter.ai/api/v1',
        OPENROUTER_API_KEY: 'sk-or-v1-ef3495cfe1f04eb881bfab159da1a0c60d30717da9a8b05304d8369f87d5f56',
        OPENROUTER_MODEL: 'mistral-7b',
        
        OLLAMA_API_BASE_URL: 'http://127.0.0.1:11434/v1',
        OLLAMA_MODEL: 'deepseek-r1:8b'
      })
    })
  ],
  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/
      }
    ]
  },
  resolve: {
    fallback: {
      fs: false,
      path: false,
      os: false
    }
  }
}; 
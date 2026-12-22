// webpack.config.js
const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');
const webpack = require('webpack');
require('dotenv').config();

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
    // Keys come from .env (git-ignored) or the shell. Never hardcode them here.
    // They are compiled into dist/, so do not publish a build made with your keys.
    new webpack.DefinePlugin({
      'process.env': JSON.stringify({
        GROQ_API_BASE_URL: process.env.GROQ_API_BASE_URL || 'https://api.groq.com/openai/v1',
        GROQ_API_KEY: process.env.GROQ_API_KEY || '',
        GROQ_MODEL: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        GEMINI_API_BASE_URL: process.env.GEMINI_API_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta2',
        GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
        GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
        COHERE_API_BASE_URL: process.env.COHERE_API_BASE_URL || 'https://api.cohere.com/v2',
        COHERE_API_KEY: process.env.COHERE_API_KEY || '',
        COHERE_MODEL: process.env.COHERE_MODEL || 'command-a-03-2025',
        OPENROUTER_API_BASE_URL: process.env.OPENROUTER_API_BASE_URL || 'https://openrouter.ai/api/v1',
        OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY || '',
        OPENROUTER_MODEL: process.env.OPENROUTER_MODEL || 'mistral-7b',
        OLLAMA_API_BASE_URL: process.env.OLLAMA_API_BASE_URL || 'http://127.0.0.1:11434/v1',
        OLLAMA_MODEL: process.env.OLLAMA_MODEL || 'deepseek-r1:8b'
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
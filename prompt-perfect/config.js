// webpack.config.js
const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');
const webpack = require('webpack');
const DotenvPlugin = require('dotenv-webpack');

module.exports = {
  mode: 'development',
  entry: {
    'background/service-worker': '../src/background/service-worker.js',
    'content/content-script': '../src/content/content-script.js',
    'popup/popup': '../src/popup/popup.js'
  },
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].js',
    clean: true
  },
  plugins: [
    new CopyPlugin({
      patterns: [
        { from: '../manifest.json', to: 'manifest.json' },
        { from: 'public', to: '' },
        { from: '../src/popup/popup.html', to: 'popup/popup.html' },
        { from: '../src/popup/popup.css', to: 'popup/popup.css' }
      ],
    }),
    new DotenvPlugin({
      systemvars: true
    }),
    new webpack.DefinePlugin({
      'process.env.API_KEY': JSON.stringify(process.env.API_KEY)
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
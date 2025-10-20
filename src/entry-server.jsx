import React from 'react';
import ReactDOMServer from 'react-dom/server';
import App from './App.jsx';

export function render(url) {
  // You can handle routing here if needed
  return ReactDOMServer.renderToString(<App />);
}

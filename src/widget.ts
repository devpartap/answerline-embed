// src/widget.ts
import { defineCustomElement } from 'vue'
import App from './App.ce.vue' // Note the .ce.vue extension

// Convert the Vue component into a Web Component
const MyWidget = defineCustomElement(App)

// Register it with the browser
// This allows users to just use <my-widget-saas> in their HTML
customElements.define('answerline-widget', MyWidget)

import { defineCustomElement } from 'vue'
import App from './App.ce.vue'
import {  widget_config } from './store/store.ts'

const scriptTag = document.getElementById('answerline-ai');
const tokenId = scriptTag?.dataset.tokenId;

if (tokenId) {
    widget_config.tokenId = tokenId;
} else {
    console.warn("AnswerLine Widget: No token_id found on script tag.");
}

const MyWidget = defineCustomElement(App)
customElements.define('answerline-widget', MyWidget)
import './theme/theme.css';
import { mount } from 'svelte';
import App from './ui/shell/App.svelte';

export default mount(App, { target: document.getElementById('app')! });

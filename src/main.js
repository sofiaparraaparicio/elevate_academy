import './styles/tokens.css';
import './styles/base.css';
import './styles/movimiento.css';
import {mount} from 'svelte';
import App from './App.svelte';

const target = document.getElementById('app');
target.textContent = ''; /* quita el esqueleto estático de index.html (misma geometría: no hay salto) */
mount(App, {target});

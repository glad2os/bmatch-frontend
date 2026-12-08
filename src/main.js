import {mount} from "svelte";
import App from "./App.svelte";

// Svelte 5 mounts components with mount(); `new App()` only works in the Svelte 4 component API.
// The target is the empty #app element from index.html, not document.body with its script tags.
const target = document.getElementById("app");
if (!target) throw new Error("#app mount point is missing");

const app = mount(App, {target});


import './styles/global.scss';

export default app;

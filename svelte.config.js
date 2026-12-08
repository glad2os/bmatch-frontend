import {vitePreprocess} from '@sveltejs/vite-plugin-svelte'

export default {
    preprocess: vitePreprocess(),
    compilerOptions: {
        // svelte-routing 2.13 still uses the Svelte 4 component API, and the app's components
        // are not migrated to runes yet. Keep both on the supported legacy API.
        compatibility: {componentApi: 4}
    }
}

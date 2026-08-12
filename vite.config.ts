import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, Plugin} from 'vite';
import {viteSingleFile} from 'vite-plugin-singlefile';

function standaloneHtmlPlugin(): Plugin {
  return {
    name: 'standalone-html-postprocess',
    enforce: 'post',
    generateBundle(_options, bundle) {
      for (const fileName in bundle) {
        if (fileName.endsWith('.html')) {
          const file = bundle[fileName];
          if (file.type === 'asset' && typeof file.source === 'string') {
            let html = file.source;
            // Remove module script type so local browser file:// execution doesn't fail CORS
            html = html.replace(/<script type="module" crossorigin>/gi, '<script>');
            html = html.replace(/<script type="module">/gi, '<script>');
            // Safely replace import.meta.url for non-module script contexts
            html = html.replace(/import\.meta\.url/g, '(document.currentScript ? document.currentScript.src : window.location.href)');

            // Escape any closing slash </ inside the inlined script bundle to prevent premature HTML parser termination
            const scriptStart = html.indexOf('<script');
            const scriptEnd = html.lastIndexOf('</script>');
            if (scriptStart !== -1 && scriptEnd !== -1) {
              const headEnd = html.indexOf('>', scriptStart) + 1;
              let head = html.substring(0, headEnd);
              let scriptContent = html.substring(headEnd, scriptEnd);
              let tail = html.substring(scriptEnd);
              // Replace ALL </ with <\/ inside JS script content
              scriptContent = scriptContent.replace(/<\//g, '<\\/');
              html = head + scriptContent + tail;
            }

            file.source = html;
          }
        }
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), viteSingleFile(), standaloneHtmlPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});


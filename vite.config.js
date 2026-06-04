import { defineConfig } from 'vite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  server: {
    port: 3000,
    open: true
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        admin: path.resolve(__dirname, 'admin.html')
      }
    }
  },
  plugins: [
    {
      name: 'save-data-and-routing-plugin',
      configureServer(server) {
        // Rewrite /admin and /admin/ to /admin.html for development pretty URLs
        server.middlewares.use((req, res, next) => {
          const url = req.url.split('?')[0];
          if (url === '/admin' || url === '/admin/') {
            req.url = '/admin.html';
          }
          next();
        });

        // Save data endpoint
        server.middlewares.use((req, res, next) => {
          if (req.method === 'POST' && req.url === '/api/save-data') {
            let body = '';
            req.on('data', chunk => {
              body += chunk.toString();
            });
            req.on('end', () => {
              try {
                const data = JSON.parse(body);
                // Save to public/site-data.json
                const filePath = path.resolve(__dirname, 'public/site-data.json');

                // Ensure public folder exists
                const publicDir = path.dirname(filePath);
                if (!fs.existsSync(publicDir)) {
                  fs.mkdirSync(publicDir, { recursive: true });
                }

                fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 'success', message: 'Data saved successfully' }));
              } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 'error', message: err.message }));
              }
            });
          } else {
            next();
          }
        });
      },
      closeBundle() {
        // Post-build: copy dist/admin.html to dist/admin/index.html for clean URLs on standard hosts
        try {
          const distDir = path.resolve(__dirname, 'dist');
          const adminHtmlPath = path.resolve(distDir, 'admin.html');
          const targetDir = path.resolve(distDir, 'admin');
          const targetHtmlPath = path.resolve(targetDir, 'index.html');

          if (fs.existsSync(adminHtmlPath)) {
            if (!fs.existsSync(targetDir)) {
              fs.mkdirSync(targetDir, { recursive: true });
            }
            fs.copyFileSync(adminHtmlPath, targetHtmlPath);
            console.log('\n✓ Successfully copied dist/admin.html to dist/admin/index.html for pretty URLs\n');
          }
        } catch (err) {
          console.error('Error copying admin.html in closeBundle:', err);
        }
      }
    }
  ]
});

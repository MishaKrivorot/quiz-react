import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

const saveApiPlugin = () => ({
  name: 'save-api',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url === '/api/save' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
          try {
            const { type, payload } = JSON.parse(body);
            if (type === 'players') {
              const fileContent = `export const initialPlayers = ${JSON.stringify(payload, null, 4)};\n`;
              fs.writeFileSync(path.resolve(__dirname, 'src/data/players.js'), fileContent);
            } else if (type === 'quizzes') {
              const quizNames = payload.map(q => ({ id: q.id, title: q.title }));
              const quizListContent = `export const quizNames = ${JSON.stringify(quizNames, null, 4)};\n`;
              fs.writeFileSync(path.resolve(__dirname, 'src/data/quizList.js'), quizListContent);

              const quizQuestions = {};
              payload.forEach(q => {
                quizQuestions[q.id] = q.data;
              });
              const quizQuestionsContent = `export const quizQuestions = ${JSON.stringify(quizQuestions, null, 4)};\n`;
              fs.writeFileSync(path.resolve(__dirname, 'src/data/quizQuestions.js'), quizQuestionsContent);
            }
            res.statusCode = 200;
            res.end(JSON.stringify({ success: true }));
          } catch (e) {
            console.error(e);
            res.statusCode = 500;
            res.end(JSON.stringify({ error: e.message }));
          }
        });
      } else {
        next();
      }
    });
  }
});

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), saveApiPlugin()],
})

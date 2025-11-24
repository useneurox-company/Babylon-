const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 7000;

const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    let filePath = '.' + req.url;

    if (filePath === './') {
        filePath = './index.html';
    }

    const extname = String(path.extname(filePath)).toLowerCase();
    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                // Файл не найден
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end('<h1>404 - Страница не найдена</h1>', 'utf-8');
            } else {
                // Ошибка сервера
                res.writeHead(500);
                res.end('Ошибка сервера: ' + error.code + ' ..\n');
            }
        } else {
            // Успешный ответ
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════╗
║                                            ║
║   🚀 Сервер запущен успешно!               ║
║                                            ║
║   📍 Адрес: http://localhost:${PORT}         ║
║                                            ║
║   Сайт аренды спецтехники готов!          ║
║   Нажмите Ctrl+C для остановки            ║
║                                            ║
╚════════════════════════════════════════════╝
    `);

    // Автоматически открываем браузер
    const { exec } = require('child_process');
    const url = `http://localhost:${PORT}`;

    switch (process.platform) {
        case 'darwin':
            exec(`open ${url}`);
            break;
        case 'win32':
            exec(`start ${url}`);
            break;
        default:
            exec(`xdg-open ${url}`);
    }
});
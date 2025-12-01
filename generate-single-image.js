require('dotenv').config();
const { writeFile } = require('fs/promises');
const https = require('https');
const path = require('path');
const Replicate = require('replicate');

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

// Функция для скачивания изображения по URL
async function downloadImage(url, filepath) {
    return new Promise((resolve, reject) => {
        https.get(url, (response) => {
            const chunks = [];
            response.on('data', (chunk) => chunks.push(chunk));
            response.on('end', async () => {
                const buffer = Buffer.concat(chunks);
                await writeFile(filepath, buffer);
                resolve();
            });
            response.on('error', reject);
        }).on('error', reject);
    });
}

// Получаем параметры из командной строки
const args = process.argv.slice(2);
const filename = args[0];
const prompt = args[1];

if (!filename || !prompt) {
    console.log('❌ Использование: node generate-single-image.js <filename> "<prompt>"');
    console.log('Пример: node generate-single-image.js mini-excavator.jpg "Professional photo of excavator..."');
    process.exit(1);
}

async function generateSingleImage() {
    try {
        console.log('🚀 ГЕНЕРАЦИЯ ИЗОБРАЖЕНИЯ\n');
        console.log(`📸 Файл: ${filename}`);
        console.log(`🤖 Модель: google/nano-banana-pro`);
        console.log(`📝 Промпт: ${prompt}\n`);
        console.log('─'.repeat(60));
        console.log('⏳ Генерирую изображение...\n');

        const output = await replicate.run(
            'google/nano-banana-pro',
            {
                input: {
                    prompt: prompt,
                },
            }
        );

        // Получаем URL изображения
        const imageUrl = output?.url?.() || output;

        if (!imageUrl || typeof imageUrl !== 'string') {
            throw new Error(`Не получен URL изображения. Output: ${JSON.stringify(output)}`);
        }

        console.log(`📥 URL получен: ${imageUrl}`);
        console.log('💾 Скачиваю изображение...\n');

        // Скачиваем и сохраняем изображение
        const filepath = path.join(__dirname, 'images', filename);
        await downloadImage(imageUrl, filepath);

        console.log('─'.repeat(60));
        console.log(`\n✅ ГОТОВО! Изображение сохранено:`);
        console.log(`   📁 Файл: images/${filename}`);
        console.log(`   🔗 Проверьте в браузере: http://127.0.0.1:7000`);
        console.log(`   🔄 Обновите страницу (Ctrl+Shift+R)\n`);

    } catch (error) {
        console.error('\n❌ ОШИБКА:', error.message);
        process.exit(1);
    }
}

generateSingleImage();

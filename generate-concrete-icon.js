require('dotenv').config();
const { writeFile } = require('fs/promises');
const https = require('https');
const path = require('path');
const Replicate = require('replicate');

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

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

async function generateConcrete() {
    console.log('🎨 Генерирую: concrete-icon.jpg');

    const output = await replicate.run(
        'google/nano-banana-pro',
        {
            input: {
                prompt: 'Minimalist icon illustration of a concrete mixer machine, simple clean silhouette, yellow (#FFC107) equipment on dark background, construction equipment icon style, flat design, professional, recognizable rotating drum shape, side view, simple geometric shapes',
            },
        }
    );

    const imageUrl = output?.url?.() || output;
    console.log(`📥 URL: ${imageUrl}`);

    const filepath = path.join(__dirname, 'demo-images', 'concrete-icon.jpg');
    await downloadImage(imageUrl, filepath);

    console.log('✅ Готово! Сохранено в: demo-images/concrete-icon.jpg');
}

generateConcrete().catch(error => {
    console.error('❌ Ошибка:', error);
    process.exit(1);
});

require('dotenv').config();
const { writeFile } = require('fs/promises');
const https = require('https');
const path = require('path');
const Replicate = require('replicate');

const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN,
});

// Функция для скачивания изображения
async function downloadImage(url, filepath) {
    return new Promise((resolve, reject) => {
        const protocol = url.startsWith('https') ? https : require('http');
        protocol.get(url, (response) => {
            if (response.statusCode === 302 || response.statusCode === 301) {
                return downloadImage(response.headers.location, filepath).then(resolve).catch(reject);
            }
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

async function generatePhoneIcon() {
    console.log('═'.repeat(60));
    console.log('📞 ГЕНЕРАЦИЯ ИКОНКИ ТЕЛЕФОНА - FLUX 1.1 PRO');
    console.log('═'.repeat(60));
    console.log('');

    const prompt = 'Minimalist phone call icon, golden yellow #ffd700 phone receiver symbol on dark teal background #2a3f4a, flat vector design, professional, clean geometric lines, centered composition, glowing golden effect, no text, app icon style, circular design';

    console.log('📝 Промпт:', prompt);
    console.log('');

    try {
        console.log('🎨 Генерация...');

        const output = await replicate.run(
            'black-forest-labs/flux-1.1-pro',
            {
                input: {
                    prompt: prompt,
                    aspect_ratio: '1:1',
                    output_format: 'png',
                    output_quality: 100,
                    safety_tolerance: 2,
                    prompt_upsampling: true
                }
            }
        );

        const imageUrl = typeof output === 'string' ? output : output?.url?.() || output;

        if (!imageUrl || typeof imageUrl !== 'string') {
            throw new Error('URL не получен');
        }

        const filepath = path.join(__dirname, 'images', 'phone-btn-icon.png');
        await downloadImage(imageUrl, filepath);

        console.log('✅ Сохранено: images/phone-btn-icon.png');
        console.log('');
        console.log('💰 Стоимость: ~$0.04');
        console.log('');
        console.log('🔗 Проверьте: http://127.0.0.1:3000');

    } catch (error) {
        console.log('❌ ОШИБКА:', error.message);
    }
}

generatePhoneIcon().catch(console.error);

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

const icons = [
    {
        filename: 'phone-icon.png',
        prompt: 'Simple minimalist line icon of a phone receiver, golden yellow color (#FFD700) on transparent background, clean design, 200x200px, professional icon style, single color icon'
    },
    {
        filename: 'email-icon.png',
        prompt: 'Simple minimalist line icon of an envelope/mail, golden yellow color (#FFD700) on transparent background, clean design, 200x200px, professional icon style, single color icon'
    },
    {
        filename: 'telegram-icon.png',
        prompt: 'Simple minimalist line icon of a paper airplane (telegram symbol), golden yellow color (#FFD700) on transparent background, clean design, 200x200px, professional icon style, single color icon'
    }
];

async function generateIcons() {
    console.log('🎨 Генерирую иконки для контактов...\n');

    let successCount = 0;
    let failCount = 0;

    for (const icon of icons) {
        try {
            console.log(`⏳ Генерирую: ${icon.filename}`);

            const output = await replicate.run(
                'google/nano-banana-pro',
                {
                    input: {
                        prompt: icon.prompt,
                    },
                }
            );

            const imageUrl = output?.url?.() || output;

            if (!imageUrl || typeof imageUrl !== 'string') {
                throw new Error(`Не получен URL изображения`);
            }

            console.log(`   📥 URL: ${imageUrl}`);

            const filepath = path.join(__dirname, 'images', icon.filename);
            await downloadImage(imageUrl, filepath);

            console.log(`   ✅ Готово! Сохранено в: images/${icon.filename}\n`);
            successCount++;

        } catch (error) {
            console.error(`   ❌ Ошибка для ${icon.filename}:`, error.message, '\n');
            failCount++;
        }
    }

    console.log(`\n========================================`);
    console.log(`✅ Успешно: ${successCount}/${icons.length}`);
    if (failCount > 0) {
        console.log(`❌ Ошибок: ${failCount}/${icons.length}`);
    }
    console.log(`========================================`);
}

generateIcons().catch(error => {
    console.error('❌ Критическая ошибка:', error);
    process.exit(1);
});

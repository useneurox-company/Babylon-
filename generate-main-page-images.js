require('dotenv').config();
const { writeFile } = require('fs/promises');
const { readFileSync } = require('fs');
const path = require('path');
const https = require('https');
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

// 6 изображений для главной страницы
const images = [
    {
        filename: 'mini-excavator.jpg',
        prompt: 'Professional photo of a compact mini excavator on a construction site, yellow/orange Takeuchi or Kubota style compact excavator with rotating cabin and small bucket, realistic equipment photography, professional construction site background with soil and gravel, sharp focus, natural daylight, equipment rental catalog style, high quality, photorealistic'
    },
    {
        filename: 'loader-new.jpg',
        prompt: 'Professional photo of a front-end wheel loader, yellow construction equipment with large front bucket, Caterpillar or Komatsu style loader, powerful machine with big wheels, realistic equipment photography, professional construction site background, sharp focus, natural daylight, equipment rental catalog style, high quality, photorealistic'
    },
    {
        filename: 'trucks.jpg',
        prompt: 'Professional photo of a large dump truck, red or yellow tipper truck with 20 ton capacity, construction dump truck with raised bed dumping gravel, realistic equipment photography, professional construction site or road background, sharp focus, natural daylight, equipment rental catalog style, high quality, photorealistic'
    },
    {
        filename: 'special-equipment.jpg',
        prompt: 'Professional photo of a yellow bulldozer, Caterpillar style dozer with large blade for earthmoving, heavy construction equipment, realistic heavy equipment photography, professional construction site background with earth and terrain, sharp focus, natural daylight, equipment rental catalog style, high quality, photorealistic'
    },
    {
        filename: 'generator.jpg',
        prompt: 'Professional photo of an industrial diesel generator, yellow or red portable power unit, compact generator set with control panel visible, realistic equipment photography, clean professional background or construction site, sharp focus, natural daylight, equipment rental catalog style, high quality, photorealistic'
    },
    {
        filename: 'construction-tools.jpg',
        prompt: 'Professional photo composition of construction equipment arranged together: yellow vibratory plate compactor, pneumatic jackhammer, and red concrete mixer, realistic equipment photography showing all three tools clearly, clean professional background, sharp focus, natural daylight, equipment rental catalog style, high quality, photorealistic'
    }
];

async function generateImages() {
    console.log('🚀 ГЕНЕРАЦИЯ ИЗОБРАЖЕНИЙ ДЛЯ ГЛАВНОЙ СТРАНИЦЫ\n');
    console.log('📋 Всего изображений: 6');
    console.log('🤖 Модель: google/nano-banana-pro');
    console.log('📁 Папка: images/\n');
    console.log('─'.repeat(60) + '\n');

    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < images.length; i++) {
        const img = images[i];
        const index = i + 1;

        try {
            console.log(`📸 [${index}/6] Генерирую: ${img.filename}`);
            console.log(`   Промпт: ${img.prompt.substring(0, 80)}...`);

            const output = await replicate.run(
                'google/nano-banana-pro',
                {
                    input: {
                        prompt: img.prompt,
                    },
                }
            );

            // Получаем URL изображения
            const imageUrl = output?.url?.() || output;

            if (!imageUrl || typeof imageUrl !== 'string') {
                throw new Error(`Не получен URL изображения. Output: ${JSON.stringify(output)}`);
            }

            console.log(`   📥 URL: ${imageUrl}`);

            // Скачиваем и сохраняем изображение
            const filepath = path.join(__dirname, 'images', img.filename);
            await downloadImage(imageUrl, filepath);

            console.log(`   ✅ Готово! Сохранено в: images/${img.filename}\n`);
            successCount++;

            // Обновляем прогресс в IMAGE-GENERATION-PROGRESS.md
            updateProgress(img.filename, '✅');

        } catch (error) {
            console.error(`   ❌ ОШИБКА: ${error.message}\n`);
            errorCount++;
            updateProgress(img.filename, '❌');
        }
    }

    console.log('─'.repeat(60));
    console.log('\n🎉 ГЕНЕРАЦИЯ ЗАВЕРШЕНА!\n');
    console.log(`✅ Успешно сгенерировано: ${successCount}/6`);
    if (errorCount > 0) {
        console.log(`❌ Ошибок: ${errorCount}/6`);
    }
    console.log('\n📂 Все изображения сохранены в папке: images/');
    console.log('🌐 Обновите браузер (Ctrl+Shift+R) чтобы увидеть новые изображения');
    console.log('🔗 http://127.0.0.1:7000\n');
}

// Обновление прогресса в файле
function updateProgress(filename, status) {
    try {
        const progressFile = path.join(__dirname, 'IMAGE-GENERATION-PROGRESS.md');
        let content = readFileSync(progressFile, 'utf-8');

        // Находим и обновляем статус для конкретного файла
        const filePattern = new RegExp(`(\\*\\*Файл\\*\\*: \`${filename}\`\\s+- \\*\\*Статус\\*\\*:) [^\\n]+`, 'g');
        content = content.replace(filePattern, `$1 ${status} Готово`);

        writeFile(progressFile, content);
    } catch (error) {
        // Игнорируем ошибки обновления прогресса
    }
}

// Запуск генерации
generateImages().catch(error => {
    console.error('❌ Критическая ошибка:', error);
    process.exit(1);
});

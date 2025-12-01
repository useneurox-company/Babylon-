require('dotenv').config();
const { writeFile, mkdir } = require('fs/promises');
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
        filename: 'mini-excavator-icon.jpg',
        prompt: 'Minimalist icon illustration of a compact mini excavator, simple clean silhouette, yellow (#FFC107) equipment on dark background, construction equipment icon style, flat design, professional, recognizable shape, side view, simple geometric shapes, construction industry icon'
    },
    {
        filename: 'loader-icon.jpg',
        prompt: 'Minimalist icon illustration of a front-end wheel loader with large bucket, simple clean silhouette, yellow (#FFC107) equipment on dark background, construction equipment icon style, flat design, professional, recognizable shape, side view, simple geometric shapes'
    },
    {
        filename: 'trucks-icon.jpg',
        prompt: 'Minimalist icon illustration of a large dump truck with raised bed, simple clean silhouette, yellow (#FFC107) vehicle on dark background, construction equipment icon style, flat design, professional, recognizable shape, side view, simple geometric shapes'
    },
    {
        filename: 'special-equipment-icon.jpg',
        prompt: 'Minimalist icon illustration of a bulldozer with large blade, simple clean silhouette, yellow (#FFC107) equipment on dark background, construction equipment icon style, flat design, professional, recognizable shape, side view, simple geometric shapes, heavy machinery icon'
    },
    {
        filename: 'generator-icon.jpg',
        prompt: 'Minimalist icon illustration of an industrial diesel generator power unit, simple clean silhouette, yellow (#FFC107) equipment on dark background, construction equipment icon style, flat design, professional, recognizable shape, front view, control panel visible, simple geometric shapes'
    },
    {
        filename: 'concrete-icon.jpg',
        prompt: 'Minimalist icon illustration of a concrete mixer machine, simple clean silhouette, yellow (#FFC107) equipment on dark background, construction equipment icon style, flat design, professional, recognizable rotating drum shape, side view, simple geometric shapes'
    },
    {
        filename: 'tools-icon.jpg',
        prompt: 'Minimalist icon illustration of construction tools including jackhammer and compactor, simple clean silhouette, yellow (#FFC107) tools on dark background, construction equipment icon style, flat design, professional, recognizable shapes arranged together, simple geometric shapes'
    },
    {
        filename: 'other-icon.jpg',
        prompt: 'Minimalist icon illustration of various construction equipment including scaffolding and wood chipper, simple clean silhouette, yellow (#FFC107) on dark background, construction equipment icon style, flat design, professional, recognizable shapes, simple geometric shapes, mixed equipment composition'
    }
];

async function generateIcons() {
    console.log('🚀 ГЕНЕРАЦИЯ ИКОНОК ДЛЯ DEMO СТРАНИЦЫ\n');
    console.log('📋 Всего иконок: 8');
    console.log('🤖 Модель: google/nano-banana-pro');
    console.log('📁 Папка: demo-images/\n');
    console.log('─'.repeat(60) + '\n');

    // Создаем папку demo-images
    try {
        await mkdir(path.join(__dirname, 'demo-images'), { recursive: true });
        console.log('✅ Папка demo-images создана\n');
    } catch (err) {
        console.log('📁 Папка demo-images уже существует\n');
    }

    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < icons.length; i++) {
        const icon = icons[i];
        const index = i + 1;

        try {
            console.log(`🎨 [${index}/8] Генерирую: ${icon.filename}`);
            console.log(`   Промпт: ${icon.prompt.substring(0, 80)}...`);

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
                throw new Error(`Не получен URL изображения. Output: ${JSON.stringify(output)}`);
            }

            console.log(`   📥 URL: ${imageUrl}`);

            const filepath = path.join(__dirname, 'demo-images', icon.filename);
            await downloadImage(imageUrl, filepath);

            console.log(`   ✅ Готово! Сохранено в: demo-images/${icon.filename}\n`);
            successCount++;

        } catch (error) {
            console.error(`   ❌ ОШИБКА: ${error.message}\n`);
            errorCount++;
        }
    }

    console.log('─'.repeat(60));
    console.log('\n🎉 ГЕНЕРАЦИЯ ЗАВЕРШЕНА!\n');
    console.log(`✅ Успешно сгенерировано: ${successCount}/8`);
    if (errorCount > 0) {
        console.log(`❌ Ошибок: ${errorCount}/8`);
    }
    console.log('\n📂 Все иконки сохранены в папке: demo-images/');
    console.log('🌐 Проверьте результат в браузере');
    console.log('🔗 http://127.0.0.1:7000/index-demo.html\n');
}

generateIcons().catch(error => {
    console.error('❌ Критическая ошибка:', error);
    process.exit(1);
});

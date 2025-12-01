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

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Иконки для секции "Почему выбирают нас"
const featureIcons = [
    {
        filename: 'icon-fleet.jpg',
        prompt: 'Minimalist golden icon of construction machinery fleet, excavator and truck silhouettes, dark slate blue background #2a3f4a, golden yellow color #ffd700, flat vector design, professional, clean geometric lines, centered composition, no text'
    },
    {
        filename: 'icon-flexible.jpg',
        prompt: 'Minimalist golden icon of calendar with clock hands, flexible time schedule symbol, dark slate blue background #2a3f4a, golden yellow color #ffd700, flat vector design, professional, clean geometric lines, centered composition, no text'
    },
    {
        filename: 'icon-service.jpg',
        prompt: 'Minimalist golden icon of wrench crossed with gear cog, technical repair service symbol, dark slate blue background #2a3f4a, golden yellow color #ffd700, flat vector design, professional, clean geometric lines, centered composition, no text'
    },
    {
        filename: 'icon-discount.jpg',
        prompt: 'Minimalist golden icon of star badge with percent symbol, VIP loyalty discount symbol, dark slate blue background #2a3f4a, golden yellow color #ffd700, flat vector design, professional, clean geometric lines, centered composition, no text'
    },
    {
        filename: 'icon-network.jpg',
        prompt: 'Minimalist golden icon of Poland map outline with location pins connected by lines, branch network symbol, dark slate blue background #2a3f4a, golden yellow color #ffd700, flat vector design, professional, clean geometric lines, centered composition, no text'
    },
    {
        filename: 'icon-delivery.jpg',
        prompt: 'Minimalist golden icon of delivery truck with speed arrow, fast shipping transport symbol, dark slate blue background #2a3f4a, golden yellow color #ffd700, flat vector design, professional, clean geometric lines, centered composition, no text'
    }
];

async function generateFeatureIcons() {
    console.log('═'.repeat(60));
    console.log('🎨 ГЕНЕРАЦИЯ ИКОНОК - FLUX 1.1 PRO');
    console.log('═'.repeat(60));
    console.log(`📊 Всего иконок: ${featureIcons.length}`);
    console.log(`💰 Примерная стоимость: ~$${(featureIcons.length * 0.04).toFixed(2)}`);
    console.log('═'.repeat(60));
    console.log('');

    let successCount = 0;
    let errorCount = 0;
    const errors = [];

    for (let i = 0; i < featureIcons.length; i++) {
        const icon = featureIcons[i];
        const progress = `[${i + 1}/${featureIcons.length}]`;

        console.log(`${progress} 🎨 ${icon.filename}`);
        console.log(`    📝 ${icon.prompt.substring(0, 70)}...`);

        try {
            const output = await replicate.run(
                'black-forest-labs/flux-1.1-pro',
                {
                    input: {
                        prompt: icon.prompt,
                        aspect_ratio: '1:1',
                        output_format: 'jpg',
                        output_quality: 95,
                        safety_tolerance: 2,
                        prompt_upsampling: true
                    }
                }
            );

            const imageUrl = typeof output === 'string' ? output : output?.url?.() || output;

            if (!imageUrl || typeof imageUrl !== 'string') {
                throw new Error('URL не получен');
            }

            const filepath = path.join(__dirname, 'images', icon.filename);
            await downloadImage(imageUrl, filepath);

            console.log(`    ✅ Сохранено: images/${icon.filename}`);
            successCount++;

        } catch (error) {
            console.log(`    ❌ ОШИБКА: ${error.message}`);
            errorCount++;
            errors.push({ filename: icon.filename, error: error.message });
        }

        if (i < featureIcons.length - 1) {
            await delay(2000);
        }

        console.log('');
    }

    console.log('═'.repeat(60));
    console.log('📊 ИТОГОВЫЙ ОТЧЕТ');
    console.log('═'.repeat(60));
    console.log(`✅ Успешно: ${successCount}`);
    console.log(`❌ Ошибки: ${errorCount}`);

    if (errors.length > 0) {
        console.log('\n⚠️  Файлы с ошибками:');
        errors.forEach(e => console.log(`   - ${e.filename}: ${e.error}`));
    }

    console.log('\n🔗 Проверьте: http://127.0.0.1:3000/index.html');
}

generateFeatureIcons().catch(console.error);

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
                // Handle redirect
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

// Задержка между запросами
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ========================================
// СПИСОК ВСЕХ ИЗОБРАЖЕНИЙ ДЛЯ ГЕНЕРАЦИИ
// ========================================

const allImages = [
    // === КАТЕГОРИИ (8 шт) ===
    {
        filename: 'mini-excavator.jpg',
        prompt: 'Professional product photography of a compact yellow mini excavator Takeuchi TB216, construction site background, clean industrial setting, daylight, sharp focus, high detail, realistic metal textures, professional lighting'
    },
    {
        filename: 'loader-new.jpg',
        prompt: 'Professional product photography of a yellow wheel loader CAT, industrial warehouse setting, clean background, daylight, sharp focus, high detail, realistic metal textures, professional lighting'
    },
    {
        filename: 'trucks.jpg',
        prompt: 'Professional product photography of a large dump truck MAN TGS, construction site, industrial setting, daylight, sharp focus, high detail, realistic, professional lighting'
    },
    {
        filename: 'special-equipment.jpg',
        prompt: 'Professional product photography of a yellow bulldozer Caterpillar D6, construction site, earth moving, daylight, sharp focus, high detail, realistic metal textures'
    },
    {
        filename: 'generator.jpg',
        prompt: 'Professional product photography of an industrial diesel power generator, clean white background, studio lighting, sharp focus, high detail, realistic metal textures'
    },
    {
        filename: 'concrete-mixer.jpg',
        prompt: 'Professional product photography of a concrete mixer truck, construction site, cement pouring, daylight, sharp focus, high detail, realistic'
    },
    {
        filename: 'construction-tools.jpg',
        prompt: 'Professional product photography of construction power tools including jackhammer and drill on workbench, clean industrial background, studio lighting, sharp focus, high detail'
    },
    {
        filename: 'scaffolding.jpg',
        prompt: 'Professional product photography of metal scaffolding system on construction site, building facade, daylight, sharp focus, high detail, realistic metal textures'
    },

    // === МИНИКОПАРКИ (4 шт) ===
    {
        filename: 'takeuchi-tb216.jpg',
        prompt: 'Professional product photography of Takeuchi TB216 mini excavator, yellow compact excavator, construction site, daylight, sharp focus, high detail, realistic'
    },
    {
        filename: 'kubota-kx19.jpg',
        prompt: 'Professional product photography of Kubota KX-19 mini excavator, orange compact excavator, construction site, daylight, sharp focus, high detail, realistic'
    },
    {
        filename: 'wacker-neuson-et24.jpg',
        prompt: 'Professional product photography of Wacker Neuson ET24 mini excavator, yellow compact excavator, construction site, daylight, sharp focus, high detail, realistic'
    },
    {
        filename: 'case-cx16b.jpg',
        prompt: 'Professional product photography of Case CX16B mini excavator, red compact excavator, construction site, daylight, sharp focus, high detail, realistic'
    },

    // === ПОГРУЗЧИКИ (3 шт) ===
    {
        filename: 'forklift.jpg',
        prompt: 'Professional product photography of Toyota forklift in warehouse, yellow industrial forklift, clean background, sharp focus, high detail, realistic'
    },
    {
        filename: 'front-loader.jpg',
        prompt: 'Professional product photography of CAT front wheel loader, yellow construction loader, construction site, daylight, sharp focus, high detail, realistic'
    },
    {
        filename: 'bobcat-loader.jpg',
        prompt: 'Professional product photography of Bobcat skid steer loader, white compact loader, construction site, daylight, sharp focus, high detail, realistic'
    },

    // === ГРУЗОВОЙ ТРАНСПОРТ (3 шт) ===
    {
        filename: 'dump-truck.jpg',
        prompt: 'Professional product photography of MAN dump truck, large tipper truck, construction site, daylight, sharp focus, high detail, realistic'
    },
    {
        filename: 'tir-truck.jpg',
        prompt: 'Professional product photography of Scania TIR semi truck with trailer, highway background, daylight, sharp focus, high detail, realistic'
    },
    {
        filename: 'laweta.jpg',
        prompt: 'Professional product photography of flatbed tow truck car transporter, yellow recovery vehicle, road background, daylight, sharp focus, high detail, realistic'
    },

    // === СПЕЦТЕХНИКА (4 шт) ===
    {
        filename: 'bulldozer-new.jpg',
        prompt: 'Professional product photography of Caterpillar D6 bulldozer, yellow dozer, construction site, earth moving, daylight, sharp focus, high detail, realistic'
    },
    {
        filename: 'road-roller.jpg',
        prompt: 'Professional product photography of asphalt road roller compactor, yellow construction equipment, road construction, daylight, sharp focus, high detail, realistic'
    },
    {
        filename: 'crane.jpg',
        prompt: 'Professional product photography of mobile crane Liebherr, yellow construction crane, construction site, daylight, sharp focus, high detail, realistic'
    },
    {
        filename: 'compactor.jpg',
        prompt: 'Professional product photography of soil compactor vibrating plate, yellow construction equipment, construction site, daylight, sharp focus, high detail, realistic'
    },

    // === ГЕНЕРАТОРЫ (3 шт) ===
    {
        filename: 'generator-new.jpg',
        prompt: 'Professional product photography of portable diesel generator 5kW, yellow industrial generator, clean background, studio lighting, sharp focus, high detail, realistic'
    },
    {
        filename: 'generator-medium.jpg',
        prompt: 'Professional product photography of industrial diesel generator 30kW, large power generator, industrial setting, sharp focus, high detail, realistic'
    },
    {
        filename: 'generator-large.jpg',
        prompt: 'Professional product photography of large industrial diesel generator 100kW, heavy duty power generator, industrial facility, sharp focus, high detail, realistic'
    },

    // === БЕТОННОЕ ОБОРУДОВАНИЕ (3 шт) ===
    {
        filename: 'concrete-vibrator.jpg',
        prompt: 'Professional product photography of concrete vibrator tool with flexible shaft, orange construction tool, clean background, studio lighting, sharp focus, high detail, realistic'
    },
    {
        filename: 'concrete-cutter.jpg',
        prompt: 'Professional product photography of concrete floor saw cutter, red construction cutting machine, construction site, daylight, sharp focus, high detail, realistic'
    },
    {
        filename: 'concrete-bucket.jpg',
        prompt: 'Professional product photography of concrete bucket for crane, metal concrete pouring bucket, construction site, daylight, sharp focus, high detail, realistic'
    },

    // === ИНСТРУМЕНТЫ (6 шт) ===
    {
        filename: 'jackhammer.jpg',
        prompt: 'Professional product photography of electric jackhammer demolition hammer, orange power tool, clean background, studio lighting, sharp focus, high detail, realistic'
    },
    {
        filename: 'pressure-washer.jpg',
        prompt: 'Professional product photography of industrial pressure washer Karcher, yellow cleaning equipment, clean background, studio lighting, sharp focus, high detail, realistic'
    },
    {
        filename: 'heater.jpg',
        prompt: 'Professional product photography of industrial diesel space heater, orange construction heater, clean background, studio lighting, sharp focus, high detail, realistic'
    },
    {
        filename: 'dehumidifier.jpg',
        prompt: 'Professional product photography of industrial dehumidifier, white construction drying equipment, clean background, studio lighting, sharp focus, high detail, realistic'
    },
    {
        filename: 'wood-chipper.jpg',
        prompt: 'Professional product photography of wood chipper shredder machine, orange garden equipment, outdoor setting, daylight, sharp focus, high detail, realistic'
    },
    {
        filename: 'tractor.jpg',
        prompt: 'Professional product photography of John Deere compact tractor, green agricultural tractor, farm setting, daylight, sharp focus, high detail, realistic'
    }
];

// ========================================
// ГЕНЕРАЦИЯ ИЗОБРАЖЕНИЙ
// ========================================

async function generateAllImages() {
    console.log('═'.repeat(60));
    console.log('🚀 ГЕНЕРАЦИЯ ИЗОБРАЖЕНИЙ - FLUX 1.1 PRO');
    console.log('═'.repeat(60));
    console.log(`📊 Всего изображений: ${allImages.length}`);
    console.log(`💰 Примерная стоимость: ~$${(allImages.length * 0.04).toFixed(2)}`);
    console.log('═'.repeat(60));
    console.log('');

    let successCount = 0;
    let errorCount = 0;
    const errors = [];

    for (let i = 0; i < allImages.length; i++) {
        const img = allImages[i];
        const progress = `[${i + 1}/${allImages.length}]`;

        console.log(`${progress} 🎨 ${img.filename}`);
        console.log(`    📝 ${img.prompt.substring(0, 60)}...`);

        try {
            const output = await replicate.run(
                'black-forest-labs/flux-1.1-pro',
                {
                    input: {
                        prompt: img.prompt,
                        aspect_ratio: '4:3',
                        output_format: 'jpg',
                        output_quality: 90,
                        safety_tolerance: 2,
                        prompt_upsampling: true
                    }
                }
            );

            // Flux 1.1 Pro возвращает URL напрямую
            const imageUrl = typeof output === 'string' ? output : output?.url?.() || output;

            if (!imageUrl || typeof imageUrl !== 'string') {
                throw new Error('URL не получен');
            }

            const filepath = path.join(__dirname, 'images', img.filename);
            await downloadImage(imageUrl, filepath);

            console.log(`    ✅ Сохранено: images/${img.filename}`);
            successCount++;

        } catch (error) {
            console.log(`    ❌ ОШИБКА: ${error.message}`);
            errorCount++;
            errors.push({ filename: img.filename, error: error.message });
        }

        // Пауза между запросами (избежать rate limit)
        if (i < allImages.length - 1) {
            await delay(2000);
        }

        console.log('');
    }

    // Итоговый отчет
    console.log('═'.repeat(60));
    console.log('📊 ИТОГОВЫЙ ОТЧЕТ');
    console.log('═'.repeat(60));
    console.log(`✅ Успешно: ${successCount}`);
    console.log(`❌ Ошибки: ${errorCount}`);

    if (errors.length > 0) {
        console.log('\n⚠️  Файлы с ошибками:');
        errors.forEach(e => console.log(`   - ${e.filename}: ${e.error}`));
    }

    console.log('\n🔗 Проверьте: http://127.0.0.1:3000/services.html');
    console.log('🔄 Обновите страницу (Ctrl+Shift+R)');
}

generateAllImages().catch(console.error);

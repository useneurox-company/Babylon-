const Replicate = require('replicate');
const fs = require('fs');
const path = require('path');
const https = require('https');

const replicate = new Replicate();

// Флаги для генерации - круглые иконки 32x32
const flags = [
    {
        name: 'flag-pl',
        prompt: 'A perfectly circular flag icon of Poland, top half pure white, bottom half pure red, clean horizontal division, glossy circular badge style, 3D subtle shadow, isolated on transparent background, high quality icon, 32x32 pixels style, crisp edges'
    },
    {
        name: 'flag-en',
        prompt: 'A perfectly circular flag icon of United Kingdom Union Jack, red white and blue, classic British flag design in circle shape, glossy circular badge style, 3D subtle shadow, isolated on transparent background, high quality icon, 32x32 pixels style, crisp edges'
    },
    {
        name: 'flag-de',
        prompt: 'A perfectly circular flag icon of Germany, three horizontal stripes black on top then red then gold/yellow on bottom, glossy circular badge style, 3D subtle shadow, isolated on transparent background, high quality icon, 32x32 pixels style, crisp edges'
    },
    {
        name: 'flag-ru',
        prompt: 'A perfectly circular flag icon of Russia, three horizontal stripes white on top then blue then red on bottom, glossy circular badge style, 3D subtle shadow, isolated on transparent background, high quality icon, 32x32 pixels style, crisp edges'
    }
];

async function downloadImage(url, filepath) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(filepath);
        https.get(url, (response) => {
            response.pipe(file);
            file.on('finish', () => {
                file.close();
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(filepath, () => {});
            reject(err);
        });
    });
}

async function generateFlag(flag) {
    console.log(`\n🎨 Генерирую флаг: ${flag.name}...`);

    try {
        const output = await replicate.run(
            "black-forest-labs/flux-1.1-pro",
            {
                input: {
                    prompt: flag.prompt,
                    aspect_ratio: "1:1",
                    output_format: "png",
                    safety_tolerance: 2
                }
            }
        );

        const imageUrl = output;
        const filepath = path.join(__dirname, 'images', `${flag.name}.png`);

        await downloadImage(imageUrl, filepath);
        console.log(`✅ ${flag.name}.png сохранён!`);
        return true;
    } catch (error) {
        console.error(`❌ Ошибка генерации ${flag.name}:`, error.message);
        return false;
    }
}

async function main() {
    console.log('🚀 Начинаю генерацию флагов через FLUX 1.1 Pro...\n');

    // Проверяем папку images
    const imagesDir = path.join(__dirname, 'images');
    if (!fs.existsSync(imagesDir)) {
        fs.mkdirSync(imagesDir, { recursive: true });
    }

    let success = 0;
    let failed = 0;

    for (const flag of flags) {
        const result = await generateFlag(flag);
        if (result) success++;
        else failed++;
    }

    console.log(`\n📊 Результат: ${success} успешно, ${failed} ошибок`);
}

main();

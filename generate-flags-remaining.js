const Replicate = require('replicate');
const fs = require('fs');
const path = require('path');
const https = require('https');

const replicate = new Replicate();

// Оставшиеся флаги
const flags = [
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

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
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
    console.log('🚀 Генерирую оставшиеся флаги...\n');

    for (let i = 0; i < flags.length; i++) {
        const result = await generateFlag(flags[i]);
        if (i < flags.length - 1) {
            console.log('⏳ Ожидание 12 секунд для сброса лимита...');
            await sleep(12000);
        }
    }

    console.log('\n✅ Готово!');
}

main();

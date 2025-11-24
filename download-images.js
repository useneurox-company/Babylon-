require('dotenv').config();
const https = require('https');
const fs = require('fs');
const path = require('path');

// URL изображений из сгенерированных файлов
const imageUrls = {
    'excavator.jpg': 'https://replicate.delivery/xezq/C1Asoornj8ZVDFCdqsEgOXHfZZvv8dCF1DRsLLHhuRJesPsVA/tmpky636bml.jpeg',
    'truck.jpg': fs.readFileSync('images/truck.jpg', 'utf8').trim(),
    'loader.jpg': fs.readFileSync('images/loader.jpg', 'utf8').trim(),
    'bulldozer.jpg': fs.readFileSync('images/bulldozer.jpg', 'utf8').trim(),
    'car.jpg': fs.readFileSync('images/car.jpg', 'utf8').trim(),
    'scooter.jpg': fs.readFileSync('images/scooter.jpg', 'utf8').trim()
};

async function downloadImage(url, filename) {
    return new Promise((resolve, reject) => {
        const filePath = path.join('images', filename);
        const file = fs.createWriteStream(filePath);

        https.get(url, (response) => {
            if (response.statusCode === 301 || response.statusCode === 302) {
                downloadImage(response.headers.location, filename).then(resolve).catch(reject);
                return;
            }

            response.pipe(file);
            file.on('finish', () => {
                file.close();
                console.log(`✅ ${filename} скачан`);
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(filePath, () => {});
            console.error(`❌ ${filename}: ${err.message}`);
            reject(err);
        });
    });
}

async function main() {
    console.log('📥 Скачиваю изображения...\n');

    for (const [filename, url] of Object.entries(imageUrls)) {
        try {
            console.log(`Скачиваю ${filename}...`);
            await downloadImage(url, filename);
        } catch (err) {
            console.error(`Ошибка: ${err.message}`);
        }
    }

    console.log('\n🎉 Готово!');
}

main();
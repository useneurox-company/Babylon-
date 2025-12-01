require('dotenv').config();
const Replicate = require('replicate');
const https = require('https');
const fs = require('fs');
const path = require('path');

const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN,
});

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
                console.log(`✓ Saved: ${filename}`);
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(filePath, () => {});
            reject(err);
        });
    });
}

async function main() {
    console.log('🎨 Generating transparent logo...\n');

    try {
        const output = await replicate.run("google/nano-banana-pro", {
            input: {
                prompt: "Professional luxury logo design, ornate circular badge with laurel wreath border, large bold letter 'B' in center, royal crown on top, 'BABYLON ALEKS GROUP' text around bottom, black and gold colors, isolated on completely transparent background, PNG with alpha channel, no square background, clean edges, premium quality, vector style, 4k",
                aspect_ratio: "1:1",
                num_inference_steps: 40,
                guidance_scale: 8.0
            }
        });

        console.log('Output:', output);

        const imageUrl = Array.isArray(output) ? output[0] : output;

        if (imageUrl && typeof imageUrl === 'string') {
            await downloadImage(imageUrl, 'babylon-logo-transparent.png');
            console.log('\n✅ Transparent logo generated!');
            console.log('📁 File: images/babylon-logo-transparent.png');
        } else {
            console.log('❌ Unexpected output format:', output);
        }
    } catch (err) {
        console.error('❌ Error:', err.message);
    }
}

main();

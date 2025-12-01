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
                console.log(`✓ Logo saved: ${filename}`);
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(filePath, () => {});
            reject(err);
        });
    });
}

async function main() {
    console.log('🎨 Generating Babylon logo...\n');

    try {
        const output = await replicate.run("google/nano-banana-pro", {
            input: {
                prompt: "Professional luxury emblem logo design, black and gold color scheme, circular badge with ornate laurel wreath border, royal crown on top, large letter 'B' in the center circle, elegant serif font, black ribbon banner at bottom with 'BABYLON' text in gold elegant letters, symmetrical composition, premium heraldic style, transparent background, vector art style, ultra detailed, 4k quality",
                aspect_ratio: "1:1",
                num_inference_steps: 35,
                guidance_scale: 7.5
            }
        });

        console.log('Output:', output);

        const imageUrl = Array.isArray(output) ? output[0] : output;

        if (imageUrl && typeof imageUrl === 'string') {
            await downloadImage(imageUrl, 'babylon-logo.png');
            console.log('\n✅ Logo generation complete!');
            console.log('📁 File: images/babylon-logo.png');
        } else {
            console.log('❌ Unexpected output format:', output);
        }
    } catch (err) {
        console.error('❌ Error:', err.message);
    }
}

main();

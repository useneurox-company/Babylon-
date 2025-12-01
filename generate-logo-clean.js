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
    console.log('🎨 Generating clean logo...\n');

    try {
        const output = await replicate.run("google/nano-banana-pro", {
            input: {
                prompt: "Clean professional emblem logo with letter B, laurel wreath, crown, and BABYLON ALEKS GROUP text, black and gold, transparent background, isolated design, no background fill, PNG",
                aspect_ratio: "1:1",
                num_inference_steps: 30,
                guidance_scale: 7.5
            }
        });

        const imageUrl = Array.isArray(output) ? output[0] : output;

        if (imageUrl && typeof imageUrl === 'string') {
            await downloadImage(imageUrl, 'babylon-logo-transparent.png');
            console.log('\n✅ Logo generated!');
            console.log('📁 File: images/babylon-logo-transparent.png');
        } else {
            console.log('❌ Error: unexpected format');
        }
    } catch (err) {
        console.error('❌ Error:', err.message);
    }
}

main();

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
    console.log('🎨 Generating Babylon Aleks Group Logo (Transparent PNG)...\n');

    try {
        const output = await replicate.run("google/nano-banana-pro", {
            input: {
                prompt: "Professional luxury circular emblem logo with transparent background, PNG. Black and gold circular badge, large bold gold letter B in center, ornate gold laurel wreath borders on sides, elegant royal gold crown at bottom, gold text 'BABYLON ALEKS GROUP' around bottom, heraldic premium corporate design, black circle background with gold decorations, no white or gray background, pure transparent PNG, isolated logo, 4k quality",
                aspect_ratio: "1:1",
                num_inference_steps: 40,
                guidance_scale: 8.0
            }
        });

        console.log('Output:', output);

        const imageUrl = Array.isArray(output) ? output[0] : output;

        if (imageUrl && typeof imageUrl === 'string') {
            await downloadImage(imageUrl, 'Logo-transparent.png');
            console.log('\n✅ Transparent PNG logo generated!');
            console.log('📁 File: images/Logo-transparent.png');
            console.log('\n💡 Tip: Update HTML files to use Logo-transparent.png instead of Logo.jpeg');
        } else {
            console.log('❌ Unexpected output format:', output);
        }
    } catch (err) {
        console.error('❌ Error:', err.message);
    }
}

main();

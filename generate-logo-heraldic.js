require('dotenv').config();
const Replicate = require('replicate');
const https = require('https');
const fs = require('fs');
const path = require('path');

const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN,
});

const logoStyles = [
    {
        name: 'no-crown',
        filename: 'babylon-logo-no-crown.png',
        prompt: "Professional luxury emblem logo, black and gold colors, circular badge with ornate laurel wreath border, NO crown on top, large elegant letter 'B' in the center circle, serif font, black ribbon banner at bottom with 'BABYLON' text in gold letters, symmetrical composition, premium heraldic style, clean modern look, transparent background, vector art, 4k"
    },
    {
        name: 'shield',
        filename: 'babylon-logo-shield.png',
        prompt: "Professional heraldic shield logo, black and gold colors, medieval knight shield shape in center, laurel branches on both sides, large letter 'B' embossed on shield surface, elegant serif font, black ribbon banner below with 'BABYLON' text in gold, royal knightly style, symmetrical design, premium quality, transparent background, vector art, 4k"
    },
    {
        name: 'industrial',
        filename: 'babylon-logo-industrial.png',
        prompt: "Industrial luxury emblem logo, black and metallic gold colors, circular badge with mechanical gear wreath border, stylized construction equipment or gears on top instead of crown, large bold letter 'B' in center, modern industrial font, black ribbon banner at bottom with 'BABYLON' text, construction machinery theme, premium corporate style, symmetrical, transparent background, vector art, 4k"
    }
];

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

async function generateLogo(style) {
    console.log(`\n🎨 Generating ${style.name} logo...`);

    try {
        const output = await replicate.run("google/nano-banana-pro", {
            input: {
                prompt: style.prompt,
                aspect_ratio: "1:1",
                num_inference_steps: 35,
                guidance_scale: 7.5
            }
        });

        const imageUrl = Array.isArray(output) ? output[0] : output;

        if (imageUrl && typeof imageUrl === 'string') {
            await downloadImage(imageUrl, style.filename);
            return true;
        } else {
            console.log(`❌ Unexpected output for ${style.name}`);
            return false;
        }
    } catch (err) {
        console.error(`❌ Error generating ${style.name}:`, err.message);
        return false;
    }
}

async function main() {
    console.log('🚀 Starting heraldic logo variations...\n');
    console.log('Generating 3 emblem variants:');
    console.log('1. Without crown (minimalist)');
    console.log('2. With shield (knightly)');
    console.log('3. With industrial elements (thematic)\n');

    for (let i = 0; i < logoStyles.length; i++) {
        await generateLogo(logoStyles[i]);

        // Delay between requests
        if (i < logoStyles.length - 1) {
            console.log('\n⏳ Waiting 3 seconds...');
            await new Promise(r => setTimeout(r, 3000));
        }
    }

    console.log('\n✅ All logo variants generated!');
    console.log('\n📁 Files saved in images/ folder:');
    logoStyles.forEach(style => {
        console.log(`   - ${style.filename}`);
    });
}

main();

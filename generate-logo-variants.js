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
        name: 'minimalist',
        filename: 'babylon-logo-minimalist.png',
        prompt: "Minimalist modern logo design, letter 'B' or 'BABYLON' text, clean sans-serif typography, simple geometric shapes, monochromatic black or navy blue, negative space design, corporate identity, flat design, vector style, professional, scalable, 1:1 aspect ratio"
    },
    {
        name: 'geometric',
        filename: 'babylon-logo-geometric.png',
        prompt: "Geometric corporate logo design, strong angular shapes, letter 'B' or 'BABYLON' incorporated into geometric pattern, structured grid system, modern corporate style, dark blue and grey colors, sharp lines, symmetrical composition, professional business identity, vector art, 1:1 ratio"
    },
    {
        name: 'premium',
        filename: 'babylon-logo-premium.png',
        prompt: "Luxury premium logo design, elegant letter 'B' or 'BABYLON' text, sophisticated serif or modern font, minimal gold accent on black background, refined and restrained style, high-end corporate branding, subtle elegance, professional prestige, vector quality, 1:1 format"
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
    console.log('🚀 Starting logo generation...\n');
    console.log('Generating 3 logo variants:');
    console.log('1. Minimalist modern');
    console.log('2. Geometric corporate');
    console.log('3. Premium luxury\n');

    for (let i = 0; i < logoStyles.length; i++) {
        await generateLogo(logoStyles[i]);

        // Delay between requests to avoid rate limiting
        if (i < logoStyles.length - 1) {
            console.log('\n⏳ Waiting 3 seconds before next generation...');
            await new Promise(r => setTimeout(r, 3000));
        }
    }

    console.log('\n✅ All logos generated!');
    console.log('\n📁 Files saved in images/ folder:');
    logoStyles.forEach(style => {
        console.log(`   - ${style.filename}`);
    });
}

main();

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
                console.log(`Downloaded: ${filename}`);
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(filePath, () => {});
            reject(err);
        });
    });
}

async function main() {
    console.log('Generating background image...\n');

    try {
        const output = await replicate.run("google/nano-banana", {
            input: {
                prompt: "Abstract industrial background, dark blue and teal gradient with subtle geometric patterns, construction machinery silhouettes in distance, professional corporate style, moody atmosphere, wide landscape format, 4k quality",
                aspect_ratio: "16:9"
            }
        });

        console.log('Output:', output);

        const imageUrl = Array.isArray(output) ? output[0] : output;

        if (imageUrl && typeof imageUrl === 'string') {
            await downloadImage(imageUrl, 'hexagon-bg.jpg');
            console.log('\nBackground image saved to images/hexagon-bg.jpg');
        } else {
            console.log('Unexpected output format:', output);
        }
    } catch (err) {
        console.error('Error:', err.message);
    }
}

main();

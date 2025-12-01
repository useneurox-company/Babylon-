const sharp = require('sharp');
const path = require('path');

async function cropToCircle() {
    const inputPath = path.join(__dirname, 'images', 'Logo-transparent.png');
    const outputPath = path.join(__dirname, 'images', 'Logo-clean.png');

    try {
        // Get image dimensions
        const metadata = await sharp(inputPath).metadata();
        const { width, height } = metadata;

        // Calculate circle parameters
        const size = Math.min(width, height);
        const radius = Math.floor(size / 2);
        const centerX = Math.floor(width / 2);
        const centerY = Math.floor(height / 2);

        // Create circular mask SVG
        const circleMask = Buffer.from(`
            <svg width="${width}" height="${height}">
                <circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="white"/>
            </svg>
        `);

        // Apply circular mask
        await sharp(inputPath)
            .ensureAlpha()
            .composite([{
                input: circleMask,
                blend: 'dest-in'
            }])
            .png()
            .toFile(outputPath);

        console.log('Logo cropped to circle successfully!');
        console.log('Size:', size, 'x', size);
    } catch (error) {
        console.error('Error:', error);
    }
}

cropToCircle();

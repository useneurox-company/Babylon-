/**
 * Генерация видео для главной страницы через Replicate API
 * Модель: kwaivgi/kling-v2.5-turbo-pro
 */

const Replicate = require('replicate');

// API ключ Replicate
const REPLICATE_API_TOKEN = 'r8_dkuzpU089HBWITxjp3VSTKlGbStl9Lu0zLNxz';

const replicate = new Replicate({
    auth: REPLICATE_API_TOKEN,
});

// Промпт для loop видео бульдозера
const videoPrompt = {
    name: 'bulldozer-loop',
    prompt: 'Yellow bulldozer pushing earth and dirt, powerful machine in action, blade movement pushing soil forward, dust clouds rising, construction site background, cinematic quality, seamless loop video, continuous motion, professional industrial footage, sunny day, 4K quality'
};

async function generateVideo() {
    console.log('═'.repeat(60));
    console.log('🏗️  BABYLON ALEKS GROUP - Генерация видео');
    console.log('═'.repeat(60));
    console.log('Модель: kwaivgi/kling-v2.5-turbo-pro');
    console.log('');

    console.log(`🎬 Генерация: ${videoPrompt.name}`);
    console.log(`📝 Промпт: ${videoPrompt.prompt}`);
    console.log('');
    console.log('⏳ Генерация занимает 2-5 минут...\n');

    try {
        const output = await replicate.run(
            "kwaivgi/kling-v2.5-turbo-pro",
            {
                input: {
                    prompt: videoPrompt.prompt,
                    duration: 5,
                    aspect_ratio: "16:9",
                    negative_prompt: "blurry, low quality, distorted, text, watermark"
                }
            }
        );

        console.log('═'.repeat(60));
        console.log('📊 РЕЗУЛЬТАТ:');
        console.log('═'.repeat(60));
        console.log(`\n✅ Видео "${videoPrompt.name}" готово!`);
        console.log(`🔗 URL: ${output}`);
        console.log(`\n💡 Сохраните как: videos/hero-bulldozer.mp4`);

        return output;

    } catch (error) {
        console.error(`\n❌ Ошибка: ${error.message}`);
        console.error('Полная ошибка:', JSON.stringify(error, null, 2));
        if (error.response) {
            console.error('Response:', error.response);
        }
        return null;
    }
}

generateVideo().catch(err => {
    console.error('Необработанная ошибка:', err);
    process.exit(1);
});

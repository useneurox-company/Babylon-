require('dotenv').config();
const { writeFile } = require('fs/promises');
const Replicate = require('replicate');

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

async function generateImages() {
  const images = [
    { name: 'excavator', prompt: 'professional photo of yellow excavator on construction site, clean background, high quality' },
    { name: 'crane', prompt: 'professional photo of construction crane against blue sky, modern equipment' },
    { name: 'truck', prompt: 'professional photo of dump truck, industrial vehicle, clean shot' },
    { name: 'loader', prompt: 'professional photo of wheel loader, construction equipment, high quality' },
    { name: 'bulldozer', prompt: 'professional photo of bulldozer, heavy machinery, industrial' },
    { name: 'scooter', prompt: 'professional photo of modern electric scooter for rent, clean background' },
    { name: 'car', prompt: 'professional photo of rental car, modern sedan, clean shot' },
    { name: 'forklift', prompt: 'professional photo of forklift, warehouse equipment, industrial' }
  ];

  console.log('🚀 Генерирую изображения спецтехники...\n');

  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    console.log(`📸 [${i+1}/${images.length}] Генерирую: ${img.name}...`);

    try {
      const output = await replicate.run('google/nano-banana', {
        input: { prompt: img.prompt }
      });

      await writeFile(`images/${img.name}.jpg`, output);
      console.log(`   ✅ Сохранено: images/${img.name}.jpg`);

      // Пауза между запросами
      if (i < images.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    } catch (error) {
      console.error(`   ❌ Ошибка: ${error.message}`);
    }
  }

  console.log('\n🎉 Генерация завершена!');
}

generateImages();
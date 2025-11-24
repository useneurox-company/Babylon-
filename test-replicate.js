require('dotenv').config();
const { writeFile } = require('fs/promises');
const Replicate = require('replicate');

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

async function testGeneration() {
  try {
    console.log('🚀 Начинаю тестовую генерацию...\n');

    // Тестовое фото
    console.log('📸 Генерирую тестовое фото (google/nano-banana)...');
    const photoOutput = await replicate.run(
      'google/nano-banana',
      {
        input: {
          prompt: 'professional modern tech startup logo with gradient blue and purple colors, clean design',
        },
      }
    );

    const photoUrl = photoOutput.url?.() || photoOutput;
    await writeFile('output-photo.jpg', photoOutput);
    console.log('✅ Фото готово:', photoUrl);
    console.log('   Сохранено в: output-photo.jpg\n');

    console.log('🎉 Тестовая генерация завершена!');
    console.log('\n📊 Результаты:');
    console.log('   ✅ Фото (google/nano-banana): ' + photoUrl);
    console.log('   ⏳ Видео: готов к генерации (требует больше кредита)');

  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    process.exit(1);
  }
}

testGeneration();

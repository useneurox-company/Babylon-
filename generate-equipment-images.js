const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

// Список всех изображений с названиями
const images = [
    // Для главной страницы (hexagons)
    { filename: 'mini-excavator.jpg', title: 'МИНИКОПАРКА', subtitle: 'Компактная техника' },
    { filename: 'loader-new.jpg', title: 'ПОГРУЗЧИК', subtitle: 'Фронтальный' },
    { filename: 'trucks.jpg', title: 'ГРУЗОВИК', subtitle: 'Самосвал' },
    { filename: 'special-equipment.jpg', title: 'СПЕЦТЕХНИКА', subtitle: 'Бульдозер' },
    { filename: 'generator.jpg', title: 'ГЕНЕРАТОР', subtitle: 'Агрегат' },
    { filename: 'construction-tools.jpg', title: 'ИНСТРУМЕНТЫ', subtitle: 'Строительные' },

    // Для страницы услуг
    { filename: 'front-loader.jpg', title: 'ФРОНТАЛЬНЫЙ', subtitle: 'Погрузчик' },
    { filename: 'forklift.jpg', title: 'ВИЛОЧНЫЙ', subtitle: 'Погрузчик' },
    { filename: 'dump-truck.jpg', title: 'САМОСВАЛ', subtitle: '20 тонн' },
    { filename: 'tir-truck.jpg', title: 'ТЯГАЧ TiR', subtitle: 'Дальнобой' },
    { filename: 'laweta.jpg', title: 'LAWETA', subtitle: 'Эвакуатор' },
    { filename: 'bulldozer-new.jpg', title: 'БУЛЬДОЗЕР', subtitle: 'Т-170' },
    { filename: 'crane.jpg', title: 'АВТОКРАН', subtitle: '25 тонн' },
    { filename: 'road-roller.jpg', title: 'КАТОК', subtitle: 'Дорожный' },
    { filename: 'tractor.jpg', title: 'ТРАКТОР', subtitle: 'Универсальный' },
    { filename: 'generator-new.jpg', title: 'ГЕНЕРАТОР', subtitle: '2-120 кВт' },
    { filename: 'concrete-mixer.jpg', title: 'БЕТОНОМЕШАЛКА', subtitle: '150-200 л' },
    { filename: 'concrete-vibrator.jpg', title: 'ВИБРАТОР', subtitle: 'Для бетона' },
    { filename: 'concrete-bucket.jpg', title: 'КОРЗИНА', subtitle: 'Для бетона' },
    { filename: 'compactor.jpg', title: 'ВИБРОПЛИТА', subtitle: 'Компактор' },
    { filename: 'jackhammer.jpg', title: 'ОТБОЙНЫЙ', subtitle: 'Молоток' },
    { filename: 'heater.jpg', title: 'ТЕПЛОВАЯ ПУШКА', subtitle: 'Нагреватель' },
    { filename: 'concrete-cutter.jpg', title: 'РЕЗЧИК', subtitle: 'Бетона' },
    { filename: 'wood-chipper.jpg', title: 'ИЗМЕЛЬЧИТЕЛЬ', subtitle: 'Веток' },
    { filename: 'pressure-washer.jpg', title: 'МОЙКА', subtitle: 'Высокого давления' },
    { filename: 'scaffolding.jpg', title: 'ЛЕСА', subtitle: 'Строительные' },
    { filename: 'dehumidifier.jpg', title: 'ОСУШИТЕЛЬ', subtitle: 'Воздуха' }
];

// Создаем папку images если её нет
const imagesDir = path.join(__dirname, 'images');
if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir);
}

console.log('Генерация placeholder изображений...\n');

// Генерируем каждое изображение
images.forEach((img, index) => {
    const width = 1200;
    const height = 800;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Темный градиент фон (под стиль сайта)
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#2a3f4a');
    gradient.addColorStop(0.5, '#3a4f5a');
    gradient.addColorStop(1, '#2a3f4a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Добавляем паттерн линий для текстуры
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 20; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 60, 0);
        ctx.lineTo(i * 60, height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i * 40);
        ctx.lineTo(width, i * 40);
        ctx.stroke();
    }

    // Иконка "🚧"
    ctx.font = 'bold 150px Arial';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🚧', width / 2, height / 2 - 80);

    // Основной текст
    ctx.font = 'bold 80px Arial';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(img.title, width / 2, height / 2 + 80);

    // Подзаголовок
    ctx.font = '50px Arial';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillText(img.subtitle, width / 2, height / 2 + 150);

    // Текст внизу
    ctx.font = '30px Arial';
    ctx.fillStyle = 'rgba(255, 215, 0, 0.6)';
    ctx.fillText('Babylon Aleks Group', width / 2, height - 50);

    // Сохраняем как JPG
    const buffer = canvas.toBuffer('image/jpeg', { quality: 0.9 });
    const filepath = path.join(imagesDir, img.filename);
    fs.writeFileSync(filepath, buffer);

    console.log(`✅ ${index + 1}/28 - ${img.filename}`);
});

console.log('\n✨ Все 28 placeholder изображений успешно сгенерированы!');
console.log('📁 Папка: c:\\WebSites Project\\Babylon Aleks Group\\images\\');
console.log('\n⚠️  ВАЖНО: Это временные изображения!');
console.log('💡 Замените их на реальные AI-generated фото из images-to-generate.md');

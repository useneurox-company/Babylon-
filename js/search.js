// ========================================
// Поиск с автоподсказками
// ========================================

// База техники для поиска
const equipmentData = [
    // Миникопарки
    { name: 'Takeuchi TB216', category: 'miniexcavators', keywords: ['миникопарка', 'экскаватор', 'takeuchi'] },
    { name: 'Kubota KX-19', category: 'miniexcavators', keywords: ['миникопарка', 'экскаватор', 'kubota'] },
    { name: 'Wacker Neuson ET24', category: 'miniexcavators', keywords: ['миникопарка', 'экскаватор', 'wacker'] },
    { name: 'Case CX16B', category: 'miniexcavators', keywords: ['миникопарка', 'экскаватор', 'case'] },

    // Погрузчики
    { name: 'Фронтальный погрузчик', category: 'loaders', keywords: ['погрузчик', 'фронтальный', 'loader', 'bobcat'] },
    { name: 'Вилочный погрузчик', category: 'loaders', keywords: ['погрузчик', 'вилочный', 'forklift', 'вилы'] },
    { name: 'Экскаватор-погрузчик', category: 'loaders', keywords: ['погрузчик', 'экскаватор', 'backhoe'] },

    // Грузовой транспорт
    { name: 'Самосвал 20 тонн', category: 'trucks', keywords: ['самосвал', 'грузовик', 'dump truck', '20 тонн'] },
    { name: 'Тягач TiR дальнобойный', category: 'trucks', keywords: ['тягач', 'tir', 'дальнобой', 'фура'] },
    { name: 'Эвакуатор / Laweta', category: 'trucks', keywords: ['эвакуатор', 'laweta', 'перевозка'] },

    // Спецтехника
    { name: 'Бульдозер', category: 'special', keywords: ['бульдозер', 'bulldozer', 'планировка'] },
    { name: 'Автокран 25 тонн', category: 'special', keywords: ['кран', 'автокран', 'crane', '25 тонн'] },
    { name: 'Дорожный каток', category: 'special', keywords: ['каток', 'дорожный', 'асфальт', 'roller'] },
    { name: 'Трактор универсальный', category: 'special', keywords: ['трактор', 'tractor', 'сельхоз'] },

    // Генераторы
    { name: 'Генератор 2-5 кВт', category: 'generators', keywords: ['генератор', 'generator', '2 квт', '5 квт', 'электричество'] },
    { name: 'Генератор 15-30 кВт', category: 'generators', keywords: ['генератор', 'generator', '15 квт', '30 квт'] },
    { name: 'Генератор 60-120 кВт', category: 'generators', keywords: ['генератор', 'generator', '60 квт', '120 квт', 'мощный'] },

    // Бетонное оборудование
    { name: 'Бетономешалка 120-200 л', category: 'concrete', keywords: ['бетономешалка', 'бетон', 'mixer', 'мешалка'] },
    { name: 'Вибратор глубинный', category: 'concrete', keywords: ['вибратор', 'бетон', 'глубинный', 'vibrator'] },
    { name: 'Бадья для бетона', category: 'concrete', keywords: ['бадья', 'бетон', 'bucket', 'ковш'] },

    // Строительные инструменты
    { name: 'Виброплита', category: 'tools', keywords: ['виброплита', 'трамбовка', 'уплотнение', 'compactor'] },
    { name: 'Отбойный молоток', category: 'tools', keywords: ['отбойник', 'молоток', 'демонтаж', 'jackhammer'] },
    { name: 'Тепловая пушка', category: 'tools', keywords: ['тепловая', 'пушка', 'обогрев', 'heater'] },
    { name: 'Резчик швов (бетона)', category: 'tools', keywords: ['резчик', 'бетон', 'швы', 'cutter'] },
    { name: 'Камнерезный станок', category: 'tools', keywords: ['камнерез', 'станок', 'плитка', 'резка'] },
    { name: 'Окрасочный аппарат', category: 'tools', keywords: ['окраска', 'краска', 'аппарат', 'spray'] },

    // Другое оборудование
    { name: 'Измельчитель веток', category: 'other', keywords: ['измельчитель', 'ветки', 'wood chipper', 'дерево'] },
    { name: 'Мойка высокого давления', category: 'other', keywords: ['мойка', 'давление', 'керхер', 'pressure washer'] },
    { name: 'Строительные леса', category: 'other', keywords: ['леса', 'scaffolding', 'подмости', 'высотные'] },
    { name: 'Осушитель воздуха', category: 'other', keywords: ['осушитель', 'влажность', 'dehumidifier'] },
    { name: 'Мусоросброс (Zsyp)', category: 'other', keywords: ['мусоросброс', 'zsyp', 'мусор', 'рукав'] },
    { name: 'Подметальная машина', category: 'other', keywords: ['подметальная', 'уборка', 'sweeper'] }
];

// Инициализация поиска
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');

    if (!searchInput || !searchResults) return;

    let debounceTimer;

    // Обработка ввода
    searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        const query = e.target.value.trim().toLowerCase();

        if (query.length < 2) {
            searchResults.classList.remove('show');
            return;
        }

        debounceTimer = setTimeout(() => {
            const results = searchEquipment(query);
            showResults(results, searchResults);
        }, 150);
    });

    // Закрытие при клике вне
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
            searchResults.classList.remove('show');
        }
    });

    // Закрытие по Escape
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            searchResults.classList.remove('show');
            searchInput.blur();
        }
    });
}

// Поиск по базе
function searchEquipment(query) {
    return equipmentData.filter(item => {
        const nameMatch = item.name.toLowerCase().includes(query);
        const keywordMatch = item.keywords.some(kw => kw.includes(query));
        return nameMatch || keywordMatch;
    }).slice(0, 6); // Максимум 6 результатов
}

// Отображение результатов
function showResults(results, container) {
    if (results.length === 0) {
        container.innerHTML = '<div class="search-no-results">Ничего не найдено</div>';
        container.classList.add('show');
        return;
    }

    const html = results.map(item => `
        <a href="services.html#${item.category}" class="search-result-item" data-name="${item.name}">
            <span class="search-result-name">${item.name}</span>
            <span class="search-result-category">${getCategoryName(item.category)}</span>
        </a>
    `).join('');

    container.innerHTML = html;
    container.classList.add('show');

    // Обработчик кликов по результатам
    container.querySelectorAll('.search-result-item').forEach(item => {
        item.addEventListener('click', () => {
            container.classList.remove('show');
            document.getElementById('searchInput').value = '';
        });
    });
}

// Получение названия категории
function getCategoryName(categoryId) {
    const categories = {
        'miniexcavators': 'Миникопарки',
        'loaders': 'Погрузчики',
        'trucks': 'Грузовой транспорт',
        'special': 'Спецтехника',
        'generators': 'Генераторы',
        'concrete': 'Бетонное оборудование',
        'tools': 'Инструменты',
        'other': 'Другое'
    };
    return categories[categoryId] || categoryId;
}

// Запуск при загрузке
document.addEventListener('DOMContentLoaded', initSearch);

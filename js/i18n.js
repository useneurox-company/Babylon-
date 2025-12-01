/**
 * i18n - Модуль интернационализации для Babylon Aleks Group
 * Поддерживаемые языки: PL, EN, DE, RU
 */

class I18n {
    constructor() {
        this.translations = {};
        this.defaultLang = 'pl';
        this.supportedLangs = ['pl', 'en', 'de', 'ru'];
        this.currentLang = this.getSavedLang() || this.detectLang();
    }

    // Определение языка браузера
    detectLang() {
        const browserLang = navigator.language.slice(0, 2).toLowerCase();
        return this.supportedLangs.includes(browserLang) ? browserLang : this.defaultLang;
    }

    // Получение сохранённого языка
    getSavedLang() {
        return localStorage.getItem('babylon-lang');
    }

    // Сохранение языка
    saveLang(lang) {
        localStorage.setItem('babylon-lang', lang);
    }

    // Загрузка переводов
    async load(lang) {
        if (this.translations[lang]) {
            return this.translations[lang];
        }

        try {
            // Добавляем timestamp для предотвращения кэширования
            const timestamp = new Date().getTime();
            const response = await fetch(`locales/${lang}.json?v=${timestamp}`);
            if (!response.ok) {
                throw new Error(`Failed to load ${lang}.json`);
            }
            this.translations[lang] = await response.json();
            console.log(`Loaded translations for ${lang}:`, Object.keys(this.translations[lang]));
            return this.translations[lang];
        } catch (error) {
            console.error(`Error loading translations for ${lang}:`, error);
            // Fallback to default language
            if (lang !== this.defaultLang) {
                return this.load(this.defaultLang);
            }
            return {};
        }
    }

    // Получение перевода по ключу
    t(key) {
        const keys = key.split('.');
        let value = this.translations[this.currentLang];

        for (const k of keys) {
            if (value && typeof value === 'object') {
                value = value[k];
            } else {
                return key; // Возвращаем ключ, если перевод не найден
            }
        }

        return value || key;
    }

    // Обновление DOM
    updateDOM() {
        // Обновляем все элементы с data-i18n
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const translation = this.t(key);

            if (el.hasAttribute('data-i18n-attr')) {
                const attr = el.getAttribute('data-i18n-attr');
                el.setAttribute(attr, translation);
            } else if (el.hasAttribute('data-i18n-html') || (typeof translation === 'string' && translation.includes('<'))) {
                // Используем innerHTML для переводов с HTML тегами
                el.innerHTML = translation;
            } else {
                el.textContent = translation;
            }
        });

        // Обновляем placeholder для input/textarea
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            el.placeholder = this.t(key);
        });

        // Обновляем title страницы
        const pageTitle = document.querySelector('title');
        if (pageTitle && pageTitle.hasAttribute('data-i18n')) {
            pageTitle.textContent = this.t(pageTitle.getAttribute('data-i18n'));
        }

        // Обновляем атрибут lang
        document.documentElement.lang = this.currentLang;

        // Обновляем активный флаг в переключателе
        this.updateLangSwitcher();

        // Обновляем карточки оборудования
        this.updateEquipmentCards();
    }

    // Обновление карточек оборудования
    updateEquipmentCards() {
        console.log('updateEquipmentCards called, currentLang:', this.currentLang);
        console.log('equipment_cards in translations:', this.translations[this.currentLang]?.equipment_cards ? 'found' : 'NOT FOUND');

        // Обновляем бейджи на карточках
        document.querySelectorAll('.card-badge').forEach(badge => {
            if (badge.classList.contains('popular')) {
                badge.textContent = this.t('services_page.badges.popular');
            } else if (badge.classList.contains('new')) {
                badge.textContent = this.t('services_page.badges.new');
            } else if (badge.classList.contains('universal')) {
                badge.textContent = this.t('services_page.badges.universal');
            } else if (badge.classList.contains('longhaul')) {
                badge.textContent = this.t('services_page.badges.longhaul');
            } else if (badge.classList.contains('demanded')) {
                badge.textContent = this.t('services_page.badges.demanded');
            }
        });

        // Обновляем содержимое карточек с data-equipment
        const cards = document.querySelectorAll('[data-equipment]');
        console.log('Found cards with data-equipment:', cards.length);

        cards.forEach(card => {
            const equipmentKey = card.getAttribute('data-equipment');
            const translations = this.translations[this.currentLang]?.equipment_cards?.[equipmentKey];

            if (!translations) {
                console.warn(`No translations found for: ${equipmentKey}`);
                return;
            }
            console.log(`Translating card: ${equipmentKey}`);

            // Обновляем заголовок (если есть перевод)
            const title = card.querySelector('.card-title');
            if (title && translations.title) {
                title.textContent = translations.title;
            }

            // Обновляем подзаголовок
            const subtitle = card.querySelector('.card-subtitle');
            if (subtitle && translations.subtitle) {
                subtitle.textContent = translations.subtitle;
            }

            // Обновляем описание
            const description = card.querySelector('.card-description');
            if (description && translations.description) {
                description.textContent = translations.description;
            }

            // Обновляем преимущества
            const advantages = card.querySelectorAll('.card-advantages li');
            if (advantages.length && translations.advantages) {
                advantages.forEach((li, index) => {
                    if (translations.advantages[index]) {
                        li.textContent = translations.advantages[index];
                    }
                });
            }
        });
    }

    // Обновление переключателя языка
    updateLangSwitcher() {
        // Обновляем текущий флаг
        const currentFlag = document.querySelector('.lang-current-flag');
        if (currentFlag) {
            currentFlag.src = `images/flag-${this.currentLang}.png`;
            currentFlag.alt = this.currentLang.toUpperCase();
        }

        // Отмечаем активный язык в dropdown
        document.querySelectorAll('.lang-option').forEach(option => {
            const lang = option.getAttribute('data-lang');
            option.classList.toggle('active', lang === this.currentLang);
        });

        // Мобильная версия
        document.querySelectorAll('.mobile-lang-btn').forEach(btn => {
            const lang = btn.getAttribute('data-lang');
            btn.classList.toggle('active', lang === this.currentLang);
        });
    }

    // Смена языка
    async switchLang(lang) {
        if (!this.supportedLangs.includes(lang)) {
            console.warn(`Language ${lang} is not supported`);
            return;
        }

        this.currentLang = lang;
        this.saveLang(lang);
        await this.load(lang);
        this.updateDOM();

        // Событие смены языка
        window.dispatchEvent(new CustomEvent('langChanged', { detail: { lang } }));
    }

    // Инициализация
    async init() {
        await this.load(this.currentLang);
        this.updateDOM();
        this.initSwitcher();
    }

    // Инициализация переключателя
    initSwitcher() {
        const self = this;

        // Desktop dropdown
        const langSwitcher = document.querySelector('.lang-switcher');
        if (langSwitcher) {
            const currentBtn = langSwitcher.querySelector('.lang-current');
            const dropdown = langSwitcher.querySelector('.lang-dropdown');

            if (currentBtn && dropdown) {
                currentBtn.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    langSwitcher.classList.toggle('open');
                    console.log('Dropdown toggled:', langSwitcher.classList.contains('open'));
                });

                // Закрытие при клике вне
                document.addEventListener('click', function(e) {
                    if (!langSwitcher.contains(e.target)) {
                        langSwitcher.classList.remove('open');
                    }
                });

                // Выбор языка
                dropdown.querySelectorAll('.lang-option').forEach(function(option) {
                    option.addEventListener('click', function(e) {
                        e.preventDefault();
                        e.stopPropagation();
                        const lang = option.getAttribute('data-lang');
                        console.log('Switching to:', lang);
                        self.switchLang(lang);
                        langSwitcher.classList.remove('open');
                    });
                });
            }
        }

        // Mobile buttons
        document.querySelectorAll('.mobile-lang-btn').forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                const lang = btn.getAttribute('data-lang');
                console.log('Mobile switching to:', lang);
                self.switchLang(lang);
            });
        });

        console.log('i18n switcher initialized, current lang:', this.currentLang);
    }
}

// Создание глобального экземпляра
const i18n = new I18n();

// Автоинициализация при загрузке DOM
document.addEventListener('DOMContentLoaded', () => {
    i18n.init();
});

// Экспорт для модульного использования
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { I18n, i18n };
}

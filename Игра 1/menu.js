const SAVE_KEY = 'mistbound-game-saves';
const SETTINGS_KEY = 'mistbound-game-settings';
const LEGACY_SAVE_KEY = 'signal-game-saves';
const LEGACY_SETTINGS_KEY = 'signal-game-settings';
const defaultSettings = {
    master: 75,
    music: 62,
    effects: 80,
    subtitles: true,
    language: 'Русский',
    difficulty: 'Обычная',
    controlType: 'Клавиатура/Мышь',
    autoSwitchControl: false,
    cameraHorizontal: 3,
    cameraVertical: 3,
    aimHorizontal: 3,
    aimVertical: 3,
    autoViewHeight: true,
    smartCamera: true,
    cameraDistance: 4.5,
    shipCameraCorrection: 'Только вне боя',
    frameRate: '60',
    verticalSync: 'Включить',
    shadowQuality: 'Высокое',
    globalLighting: 'Высокое',
    postProcessing: 'Высокое',
    effectsQuality: 'Высокое',
    environmentDetail: 'Высокое',
    antiAliasing: 'FSR 2',
    volumetricFog: 'Включить',
    reflections: 'Включить',
    blurQuality: 'Ультра',
    glow: 'Включить',
    crowdDensity: 'Высокое'
};
const graphicsQualities = ['Низкое', 'Среднее', 'Высокое', 'Ультра'];
const graphicsSwitchOptions = ['Включить', 'Отключить'];
const graphicsSettingOptions = {
    frameRate: ['30', '60', '90', '120', '144', 'Без ограничений'],
    verticalSync: graphicsSwitchOptions,
    shadowQuality: graphicsQualities,
    globalLighting: graphicsQualities,
    postProcessing: graphicsQualities,
    effectsQuality: graphicsQualities,
    environmentDetail: graphicsQualities,
    antiAliasing: ['Отключить', 'FXAA', 'TAA', 'FSR 2'],
    volumetricFog: graphicsSwitchOptions,
    reflections: graphicsSwitchOptions,
    blurQuality: graphicsQualities,
    glow: graphicsSwitchOptions,
    crowdDensity: graphicsQualities
};
const demoProfile = { progressPercent: 18, chapter: 1, totalChapters: 6, playTimeSeconds: 26760, level: 1, region: 'Ледяное нагорье' };
const storyScenes = [
    { title: 'Сигнал в метели', region: 'Ледяное нагорье', text: 'Тусклый огонёк вспыхивает за перевалом. Ты находишь старый маяк и слышишь зов, который не мог принести ветер.' },
    { title: 'Следы на льду', region: 'Замёрзшее озеро', text: 'Свежие следы ведут к замёрзшему озеру. Подо льдом медленно движется огромная тень.' },
    { title: 'Граница тумана', region: 'Граница тумана', text: 'Туман расступается. Перед тобой появляется Fogwarden — и древнее приключение только начинается.' }
];
let storageReadFailed = false;

function readStorage(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch (error) {
        console.error(`Не удалось прочитать данные ${key} из localStorage.`, error);
        storageReadFailed = true;
        return fallback;
    }
}

function normalizeSaves(value) {
    if (!Array.isArray(value)) return { saves: [], hasInvalidData: true };

    const saves = [];
    const usedSlots = new Set();
    const usedIds = new Set();
    let hasInvalidData = false;

    value.forEach(save => {
        if (!save || typeof save !== 'object') {
            hasInvalidData = true;
            return;
        }

        const slot = Number(save.slot);
        const id = String(save.id ?? '');
        const updatedAt = Number(save.updatedAt);
        const step = save.step === undefined ? 0 : Number(save.step);
        const progressPercent = save.progressPercent === undefined ? demoProfile.progressPercent : Number(save.progressPercent);
        const chapter = save.chapter === undefined ? 1 : Number(save.chapter);
        const playTimeSeconds = save.playTimeSeconds === undefined ? 0 : Number(save.playTimeSeconds);
        const level = save.level === undefined ? 1 : Number(save.level);
        const valid = id.length > 0 && id.length <= 64
            && [1, 2, 3].includes(slot)
            && Number.isFinite(updatedAt)
            && Number.isInteger(step) && step >= 0 && step < storyScenes.length
            && Number.isInteger(progressPercent) && progressPercent >= 0 && progressPercent <= 100
            && Number.isInteger(chapter) && chapter >= 1 && chapter <= demoProfile.totalChapters
            && Number.isFinite(playTimeSeconds) && playTimeSeconds >= 0 && playTimeSeconds <= 315360000
            && Number.isInteger(level) && level >= 1 && level <= 1000
            && !usedSlots.has(slot) && !usedIds.has(id);

        if (!valid) {
            hasInvalidData = true;
            return;
        }

        usedSlots.add(slot);
        usedIds.add(id);
        saves.push({
            id,
            slot,
            updatedAt,
            step,
            modeLabel: typeof save.modeLabel === 'string' ? save.modeLabel.slice(0, 60) : 'Одиночная игра',
            progress: typeof save.progress === 'string' ? save.progress.slice(0, 100) : 'Сохранено',
            difficulty: ['Спокойная', 'Обычная', 'Сложная'].includes(save.difficulty) ? save.difficulty : defaultSettings.difficulty,
            progressPercent,
            chapter,
            totalChapters: demoProfile.totalChapters,
            playTimeSeconds,
            level,
            region: typeof save.region === 'string' ? save.region.slice(0, 60) : demoProfile.region
        });
    });

    return { saves, hasInvalidData };
}

const storedSettings = { ...defaultSettings, ...readStorage(SETTINGS_KEY, readStorage(LEGACY_SETTINGS_KEY, {})) };
delete storedSettings.renderingScale;
if (!['Спокойная', 'Обычная', 'Сложная'].includes(storedSettings.difficulty)) storedSettings.difficulty = defaultSettings.difficulty;
if (storedSettings.language !== 'Русский') storedSettings.language = defaultSettings.language;
['master', 'music', 'effects'].forEach(key => {
    const value = Number(storedSettings[key]);
    storedSettings[key] = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : defaultSettings[key];
});
if (typeof storedSettings.subtitles !== 'boolean') storedSettings.subtitles = defaultSettings.subtitles;
if (!['Клавиатура/Мышь', 'Геймпад'].includes(storedSettings.controlType)) storedSettings.controlType = defaultSettings.controlType;
if (!['Всегда', 'Только вне боя', 'Отключить'].includes(storedSettings.shipCameraCorrection)) {
    storedSettings.shipCameraCorrection = defaultSettings.shipCameraCorrection;
}
['autoSwitchControl', 'autoViewHeight', 'smartCamera'].forEach(key => {
    if (typeof storedSettings[key] !== 'boolean') storedSettings[key] = defaultSettings[key];
});
['cameraHorizontal', 'cameraVertical', 'aimHorizontal', 'aimVertical'].forEach(key => {
    const value = Number(storedSettings[key]);
    storedSettings[key] = Number.isFinite(value) ? Math.min(5, Math.max(0, Math.round(value))) : defaultSettings[key];
});
const cameraDistance = Number(storedSettings.cameraDistance);
storedSettings.cameraDistance = Number.isFinite(cameraDistance)
    ? Number(Math.min(20, Math.max(0.5, cameraDistance)).toFixed(1))
    : defaultSettings.cameraDistance;
Object.entries(graphicsSettingOptions).forEach(([key, options]) => {
    if (!options.includes(storedSettings[key])) storedSettings[key] = defaultSettings[key];
});

const storedSaves = normalizeSaves(readStorage(SAVE_KEY, readStorage(LEGACY_SAVE_KEY, [])));
if (storedSaves.hasInvalidData) {
    console.warn('Некоторые сохранения повреждены или имеют неверный формат; они не будут загружены.');
    storageReadFailed = true;
}

const state = {
    view: 'home',
    difficulty: storedSettings.difficulty,
    saves: storedSaves.saves,
    settings: storedSettings,
    storyStep: 0,
    currentSaveId: null,
    sessionStartedAt: null,
    exitAttempted: false,
    toastTimer: null,
    loadingTimer: null
};

const panel = document.getElementById('menu-panel');

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function persistSaves() {
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(state.saves));
        return true;
    } catch (error) {
        console.error('Не удалось сохранить игровой прогресс в localStorage.', error);
        showToast('Не удалось сохранить прогресс. Экспортируй резервную копию.');
        return false;
    }
}

function persistSettings() {
    try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings));
        return true;
    } catch (error) {
        console.error('Не удалось сохранить настройки в localStorage.', error);
        showToast('Не удалось сохранить настройки на этом устройстве.');
        return false;
    }
}

function exportSaves() {
    const backup = {
        format: 'mistbound-save-backup',
        version: 1,
        exportedAt: new Date().toISOString(),
        saves: state.saves
    };
    const file = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mistbound-saves.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Резервная копия скачана.');
}

async function importSaves(file) {
    if (file.size > 256000) {
        showToast('Файл резервной копии слишком большой.');
        return;
    }

    let backup;
    try {
        backup = JSON.parse(await file.text());
    } catch (error) {
        console.error('Не удалось прочитать файл резервной копии.', error);
        showToast('Файл резервной копии повреждён.');
        return;
    }

    if (!backup || backup.format !== 'mistbound-save-backup' || backup.version !== 1 || !Array.isArray(backup.saves)) {
        showToast('Формат файла резервной копии не поддерживается.');
        return;
    }

    const imported = normalizeSaves(backup.saves);
    if (imported.hasInvalidData) {
        showToast('В резервной копии есть повреждённые сохранения.');
        return;
    }
    if (!window.confirm('Импорт заменит все сохранения на этом устройстве. Продолжить?')) return;

    const previousSaves = state.saves;
    state.saves = imported.saves;
    if (persistSaves()) {
        render(true);
        showToast('Сохранения импортированы.');
    } else {
        state.saves = previousSaves;
    }
}

function formatDate(value) {
    return new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(value));
}

function formatPlaytime(seconds) {
    const minutes = Math.floor(Math.max(0, Number(seconds) || 0) / 60);
    return `${Math.floor(minutes / 60)}ч ${String(minutes % 60).padStart(2, '0')}м`;
}

function renderHome() {
    const lastSave = [...state.saves].sort((a, b) => b.updatedAt - a.updatedAt)[0];
    const profile = { ...demoProfile, ...lastSave };
    return `<p class="panel-kicker">ГЛАВНОЕ МЕНЮ</p>
        <h2 class="panel-title">Туман хранит древнюю тайну.</h2>
        <p class="panel-copy">Выбери режим, настрой игру или изучи руководство перед путешествием.</p>
        <dl class="profile-stats" aria-label="Статистика игрового профиля">
            <div><dt>Прогресс кампании</dt><dd>${profile.progressPercent}%</dd></div>
            <div><dt>Последняя глава</dt><dd>${profile.chapter} из ${profile.totalChapters}</dd></div>
            <div><dt>Время в игре</dt><dd>${formatPlaytime(profile.playTimeSeconds)}</dd></div>
            <div><dt>Уровень персонажа</dt><dd>${profile.level}</dd></div>
            <div class="profile-stat-region"><dt>Последний регион</dt><dd>${escapeHtml(profile.region)}</dd></div>
        </dl>
        <div class="save-summary"><span>ПОСЛЕДНЕЕ СОХРАНЕНИЕ</span><strong>${lastSave ? `СЛОТ ${String(lastSave.slot).padStart(2, '0')} · ${formatDate(lastSave.updatedAt)}` : 'ПОКА НЕТ'}</strong></div>
        <div class="action-row">${lastSave ? '<button class="game-button" type="button" data-action="continue-game">Продолжить</button>' : '<button class="game-button" type="button" data-view="solo">Новая игра</button>'}<button class="game-button secondary" type="button" data-view="saves">Сохранения</button></div>`;
}

function renderSolo() {
    return `<p class="panel-kicker">ОДИНОЧНЫЙ РЕЖИМ</p>
        <h2 class="panel-title">Начни путешествие</h2>
        <p class="panel-copy">Выбери сложность и отправляйся через ледяное нагорье. Прогресс демо сохранится в этом браузере.</p>
        <div class="option-group" role="group" aria-label="Сложность игры">${['Спокойная', 'Обычная', 'Сложная'].map(level => `<button class="option-button" type="button" data-difficulty="${level}" aria-pressed="${state.difficulty === level}">${level}</button>`).join('')}</div>
        <div class="action-row"><button class="game-button" type="button" data-action="start-game">Новая игра <span class="button-arrow">→</span></button><button class="game-button secondary" type="button" data-view="saves">Сохранения</button></div>`;
}

function renderJoin() {
    return `<p class="panel-kicker">СОВМЕСТНАЯ ИГРА</p>
        <h2 class="panel-title">Присоединиться к отряду</h2>
        <p class="panel-copy">Введи имя и код комнаты. Для реального сетевого подключения нужен игровой сервер; в этой демоверсии проверяется только форма.</p>
        <form class="connect-form" data-form="join">
            <label>Имя игрока<input name="nickname" autocomplete="nickname" maxlength="20" required></label>
            <label>Код комнаты<input name="room" minlength="4" maxlength="8" pattern="(?:[A-Za-z0-9]|-){4,8}" required placeholder="FROST-01" title="От 4 до 8 букв, цифр или дефисов"></label>
            <button class="game-button" type="submit">Проверить код <span class="button-arrow">→</span></button>
        </form>`;
}

function renderSaves() {
    const slots = [1, 2, 3].map(slot => {
        const save = state.saves.find(item => item.slot === slot);
        const details = save ? `<span>${escapeHtml(save.modeLabel || 'Mistbound')} · ${escapeHtml(save.progress || 'Сохранено')} · ${formatDate(save.updatedAt)}</span>` : '<span class="slot-empty">ПУСТО</span>';
        const actions = save ? `<div class="slot-actions"><button type="button" data-action="delete-save" data-id="${escapeHtml(save.id)}" aria-label="Удалить сохранение в слоте ${slot}">Удалить</button></div>` : '';
        return `<div class="save-slot"><div><strong>СЛОТ ${String(slot).padStart(2, '0')}</strong>${details}</div>${actions}</div>`;
    }).join('');
    return `<p class="panel-kicker">СЛОТЫ ИГРЫ</p><h2 class="panel-title">Сохранения</h2><p class="panel-copy">Прогресс хранится в этом браузере. Скачай резервную копию, чтобы не потерять его при очистке данных сайта.</p><div class="save-list">${slots}</div>
        <div class="save-backup-actions">
            <button class="game-button secondary" type="button" data-action="export-saves">Скачать копию</button>
            <label class="game-button secondary backup-file-label">Импортировать копию<input type="file" accept="application/json,.json" data-save-import aria-label="Выбрать файл резервной копии"></label>
        </div>`;
}

function renderSettings() {
    const settingRange = (key, label, min, max, step = 1, suffix = '') => `<label class="setting-row setting-range-row"><span>${label}</span><output data-output="${key}">${state.settings[key]}${suffix}</output><input type="range" min="${min}" max="${max}" step="${step}" value="${state.settings[key]}" data-setting="${key}" data-suffix="${suffix}" aria-label="${label}"></label>`;
    const settingSelect = (key, label, options) => `<label class="setting-row setting-select-row"><span>${label}</span><select data-setting="${key}" aria-label="${label}">${options.map(([value, text, disabled]) => `<option value="${escapeHtml(value)}"${state.settings[key] === value ? ' selected' : ''}${disabled ? ' disabled' : ''}>${escapeHtml(text)}</option>`).join('')}</select></label>`;
    const settingToggle = (key, label) => `<div class="setting-row toggle-row"><span id="setting-label-${key}">${label}</span><button class="toggle-control" type="button" role="switch" aria-checked="${state.settings[key]}" data-setting="${key}" aria-labelledby="setting-label-${key}"></button></div>`;
    return `<p class="panel-kicker">НАСТРОЙКИ</p><h2 class="panel-title">Настрой под себя</h2>
        <section class="settings-section" aria-labelledby="settings-control-title">
            <h3 class="settings-heading" id="settings-control-title">Управление</h3>
            <div class="setting-list">
                ${settingSelect('controlType', 'Тип управления', [['Клавиатура/Мышь', 'Клавиатура/Мышь'], ['Геймпад', 'Геймпад']])}
                ${settingToggle('autoSwitchControl', 'Автоматическое переключение устройства управления главного меню')}
            </div>
        </section>
        <section class="settings-section" aria-labelledby="settings-camera-title">
            <h3 class="settings-heading" id="settings-camera-title">Камера</h3>
            <div class="setting-list">
                ${settingRange('cameraHorizontal', 'Чувствительность камеры по горизонтали', 0, 5)}
                ${settingRange('cameraVertical', 'Чувствительность камеры по вертикали', 0, 5)}
                ${settingRange('aimHorizontal', 'Чувствительность камеры по горизонтали (режим прицеливания)', 0, 5)}
                ${settingRange('aimVertical', 'Чувствительность камеры по вертикали (режим прицеливания)', 0, 5)}
                ${settingToggle('autoViewHeight', 'Автоматическая настройка высоты обзора')}
                ${settingToggle('smartCamera', 'Умная камера в бою')}
                ${settingRange('cameraDistance', 'Дальность камеры по умолчанию', 0.5, 20, 0.1)}
                ${settingSelect('shipCameraCorrection', 'Автокорректировка угла обзора судна (плавание)', [['Всегда', 'Всегда'], ['Только вне боя', 'Только вне боя'], ['Отключить', 'Отключить']])}
            </div>
        </section>
        <section class="settings-section" aria-labelledby="settings-graphics-title">
            <h3 class="settings-heading" id="settings-graphics-title">Графика</h3>
            <div class="setting-list">
                ${settingSelect('frameRate', 'Частота кадров', graphicsSettingOptions.frameRate.map(value => [value, value]))}
                ${settingSelect('verticalSync', 'Вертикальная синхронизация', graphicsSettingOptions.verticalSync.map(value => [value, value]))}
                ${settingSelect('shadowQuality', 'Качество теней', graphicsQualities.map(value => [value, value]))}
                ${settingSelect('globalLighting', 'Общее освещение', graphicsQualities.map(value => [value, value]))}
                ${settingSelect('postProcessing', 'Постобработка', graphicsQualities.map(value => [value, value]))}
                ${settingSelect('effectsQuality', 'Эффекты', graphicsQualities.map(value => [value, value]))}
                ${settingSelect('environmentDetail', 'Детализация окружения', graphicsQualities.map(value => [value, value]))}
                ${settingSelect('antiAliasing', 'Сглаживание', graphicsSettingOptions.antiAliasing.map(value => [value, value]))}
                ${settingSelect('volumetricFog', 'Объёмный туман', graphicsSettingOptions.volumetricFog.map(value => [value, value]))}
                ${settingSelect('reflections', 'Отражения', graphicsSettingOptions.reflections.map(value => [value, value]))}
                ${settingSelect('blurQuality', 'Размытие', graphicsQualities.map(value => [value, value]))}
                ${settingSelect('glow', 'Свечение', graphicsSettingOptions.glow.map(value => [value, value]))}
                ${settingSelect('crowdDensity', 'Плотность толпы', graphicsQualities.map(value => [value, value]))}
            </div>
        </section>
        <section class="settings-section" aria-labelledby="settings-audio-title">
            <h3 class="settings-heading" id="settings-audio-title">Звук и интерфейс</h3>
            <div class="setting-list">
                ${settingRange('master', 'Общая громкость', 0, 100, 1, '%')}
                ${settingRange('music', 'Музыка', 0, 100, 1, '%')}
                ${settingRange('effects', 'Звуковые эффекты', 0, 100, 1, '%')}
                ${settingToggle('subtitles', 'Субтитры')}
                ${settingSelect('language', 'Язык', [['Русский', 'Русский'], ['English', 'English — скоро', true]])}
            </div>
        </section>
        <p class="settings-note">Настройки сохраняются в браузере. Параметры управления, камеры и графики пока не применяются игровым движком демоверсии; звук не подключён.</p>
        <div class="setting-actions"><button class="game-button secondary" type="button" data-action="fullscreen">Во весь экран</button><button class="subtle-button" type="button" data-action="reset-settings">Сбросить настройки</button></div>`;
}

function renderAuthors() {
    return `<p class="panel-kicker">КОМАНДА MISTBOUND</p>
        <h2 class="panel-title">Авторы проекта</h2>
        <p class="panel-copy">Mistbound вдохновлен масштабными ролевыми мирами Skyrim и ARK. Ниже указаны ключевые создатели этих проектов.</p>
        <div class="save-list">
            <div class="save-slot"><div><strong>The Elder Scrolls V: Skyrim</strong><span>Тодд Ховард — режиссёр и исполнительный продюсер; Брюс Несмит — ведущий дизайнер; Эмил Паглиаруло — ведущий сценарист</span></div></div>
            <div class="save-slot"><div><strong>ARK: Survival Evolved</strong><span>Джереми Стиглитц и Джесси Рапчак — соавторы концепции и руководители разработки Studio Wildcard</span></div></div>
        </div>
        <p class="panel-copy">Идея, история и оформление Mistbound — команда проекта Mistbound.</p>`;
}

function renderGuide() {
    return `<p class="panel-kicker">ПАМЯТКА ПУТЕШЕСТВЕННИКА</p>
        <h2 class="panel-title">Руководство</h2>
        <div class="save-list">
            <div class="save-slot"><div><strong>НАВИГАЦИЯ</strong><span>Стрелки ↑ и ↓ перемещают выбор, Enter открывает пункт, Esc возвращает в главное меню.</span></div></div>
            <div class="save-slot"><div><strong>ОДИНОЧНАЯ ИГРА</strong><span>Выбери уровень сложности и начни сюжетное демо. Прогресс хранится в браузере.</span></div></div>
            <div class="save-slot"><div><strong>НАСТРОЙКИ И СОХРАНЕНИЯ</strong><span>Громкость, субтитры и игровые слоты сохраняются на этом устройстве.</span></div></div>
        </div>`;
}

function renderExit() {
    return `<p class="panel-kicker">ЗАВЕРШЕНИЕ</p>
        <h2 class="panel-title">Покинуть Mistbound?</h2>
        <p class="panel-copy">Сохранения останутся в этом браузере. Браузер может запретить странице закрыть себя.</p>
        ${state.exitAttempted ? '<p class="exit-note">Если вкладка осталась открыта, закрой её обычным способом или вернись в меню.</p>' : ''}
        <div class="action-row"><button class="game-button" type="button" data-action="exit-game">Попробовать выйти</button><button class="game-button secondary" type="button" data-view="home">Вернуться в меню</button></div>`;
}

function renderStory() {
    const scene = storyScenes[state.storyStep];
    return `<p class="panel-kicker">ОДИНОЧНАЯ ИГРА · ГЛАВА 01</p>
        <h2 class="panel-title">${scene.title}</h2>
        <p class="story-copy">${scene.text}</p>
        <div class="action-row">${state.storyStep < storyScenes.length - 1
            ? '<button class="game-button" type="button" data-action="advance-story">Продолжить <span class="button-arrow">→</span></button>'
            : '<button class="game-button" type="button" data-action="complete-game">Завершить демо</button>'}
            <button class="game-button secondary" type="button" data-action="save-and-exit">Сохранить и выйти</button></div>`;
}

function renderLoading() {
    return `<section class="loading-screen" aria-label="Загрузка игры">
        <img src="загрузка игры.jpg" alt="Путешественник перед древними руинами">
        <p class="loading-caption" role="status">Загрузка игры<span class="loading-dots" aria-hidden="true">...</span></p>
    </section>`;
}

function render(focusPanel = false) {
    const restorePanelFocus = focusPanel || panel.contains(document.activeElement);
    const views = { home: renderHome, solo: renderSolo, join: renderJoin, saves: renderSaves, settings: renderSettings, authors: renderAuthors, guide: renderGuide, exit: renderExit, story: renderStory, loading: renderLoading };
    document.querySelector('.stage').classList.toggle('is-loading', state.view === 'loading');
    panel.innerHTML = (views[state.view] || renderHome)();
    document.querySelector('.menu-layout').classList.toggle('settings-layout', state.view === 'settings');
    const panelTitle = panel.querySelector('.panel-title');
    if (panelTitle) {
        panelTitle.tabIndex = -1;
        if (restorePanelFocus) panelTitle.focus({ preventScroll: true });
    }
    document.querySelectorAll('.game-nav [data-view]').forEach(button => {
        button.setAttribute('aria-current', button.dataset.view === state.view ? 'page' : 'false');
    });
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => toast.classList.remove('visible'), 2400);
}

function updateSetting(target) {
    const key = target.dataset.setting;
    if (!key) return;
    state.settings[key] = target.type === 'range' ? Number(target.value) : target.matches('[role="switch"]') ? target.getAttribute('aria-checked') !== 'true' : target.value;
    persistSettings();
    if (target.type === 'range') {
        const output = target.parentElement.querySelector(`[data-output="${key}"]`);
        if (output) output.value = `${target.value}${target.dataset.suffix || ''}`;
    }
    if (target.matches('[role="switch"]')) target.setAttribute('aria-checked', String(state.settings[key]));
}

function startGame() {
    const slot = [1, 2, 3].find(number => !state.saves.some(save => Number(save.slot) === number));
    if (!slot) {
        showToast('Все слоты заняты. Удали сохранение перед новой игрой.');
        state.view = 'saves';
        render(true);
        return;
    }

    const now = Date.now();
    const save = {
        id: String(Date.now()),
        slot,
        modeLabel: 'Одиночная игра',
        progress: 'Глава 01 · Сигнал в метели',
        step: 0,
        difficulty: state.difficulty,
        progressPercent: demoProfile.progressPercent,
        chapter: 1,
        playTimeSeconds: 0,
        level: 1,
        region: storyScenes[0].region,
        updatedAt: now
    };
    state.saves.push(save);
    state.currentSaveId = save.id;
    state.storyStep = 0;
    state.sessionStartedAt = null;
    persistSaves();
    state.view = 'loading';
    render(true);
    state.loadingTimer = window.setTimeout(() => {
        state.loadingTimer = null;
        state.view = 'story';
        state.sessionStartedAt = Date.now();
        render(true);
    }, 1800);
}

function updateCurrentSave(progress) {
    const save = state.saves.find(item => String(item.id) === String(state.currentSaveId));
    if (!save) return false;
    const now = Date.now();
    const stepsAdvanced = Math.max(0, state.storyStep - save.step);
    if (state.sessionStartedAt !== null) {
        save.playTimeSeconds += Math.max(0, Math.floor((now - state.sessionStartedAt) / 1000));
    }
    save.step = state.storyStep;
    save.progress = progress;
    save.progressPercent = Math.min(100, save.progressPercent + stepsAdvanced);
    save.chapter = 1;
    save.region = storyScenes[state.storyStep].region;
    save.updatedAt = now;
    state.sessionStartedAt = now;
    return persistSaves();
}

document.addEventListener('click', event => {
    const settingSwitch = event.target.closest('[data-setting][role="switch"]');
    if (settingSwitch) {
        updateSetting(settingSwitch);
        return;
    }
    const viewButton = event.target.closest('[data-view]');
    if (viewButton && !viewButton.disabled) {
        if (state.loadingTimer !== null) {
            clearTimeout(state.loadingTimer);
            state.loadingTimer = null;
        }
        if (state.view === 'story') {
            updateCurrentSave(`Глава 01 · ${storyScenes[state.storyStep].title}`);
            state.sessionStartedAt = null;
        }
        state.view = viewButton.dataset.view;
        state.exitAttempted = false;
        render(true);
        return;
    }
    const difficultyButton = event.target.closest('[data-difficulty]');
    if (difficultyButton) {
        state.difficulty = difficultyButton.dataset.difficulty;
        state.settings.difficulty = state.difficulty;
        persistSettings();
        render(true);
        return;
    }
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const { action, id } = button.dataset;
    if (action === 'delete-save') {
        const previousSaves = state.saves;
        state.saves = state.saves.filter(save => String(save.id) !== id);
        if (!persistSaves()) {
            state.saves = previousSaves;
            render(true);
            return;
        }
        render(true);
        showToast('Сохранение удалено.');
    }
    if (action === 'export-saves') exportSaves();
    if (action === 'start-game') startGame();
    if (action === 'continue-game') {
        const save = [...state.saves].sort((a, b) => b.updatedAt - a.updatedAt)[0];
        if (!save) {
            showToast('Сохранений пока нет.');
            return;
        }
        state.currentSaveId = save.id;
        state.storyStep = Math.min(Number(save.step) || 0, storyScenes.length - 1);
        state.sessionStartedAt = Date.now();
        state.view = 'story';
        render();
    }
    if (action === 'advance-story') {
        state.storyStep = Math.min(state.storyStep + 1, storyScenes.length - 1);
        updateCurrentSave(`Глава 01 · ${storyScenes[state.storyStep].title}`);
        render();
    }
    if (action === 'save-and-exit') {
        const saved = updateCurrentSave(`Глава 01 · ${storyScenes[state.storyStep].title}`);
        state.sessionStartedAt = null;
        state.view = 'home';
        render();
        if (saved) showToast('Прогресс сохранён.');
    }
    if (action === 'complete-game') {
        const saved = updateCurrentSave('Демо завершено');
        state.sessionStartedAt = null;
        state.view = 'home';
        render();
        if (saved) showToast('Демо завершено. Прогресс сохранён.');
    }
    if (action === 'exit-game') {
        window.close();
        state.exitAttempted = true;
        render();
    }
    if (action === 'reset-settings') {
        const previousSettings = state.settings;
        const previousDifficulty = state.difficulty;
        state.settings = { ...defaultSettings };
        state.difficulty = defaultSettings.difficulty;
        if (!persistSettings()) {
            state.settings = previousSettings;
            state.difficulty = previousDifficulty;
            render(true);
            return;
        }
        render();
        showToast('Настройки сброшены.');
    }
    if (action === 'fullscreen') {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen?.().catch(() => showToast('Полноэкранный режим недоступен.'));
    }
});

document.addEventListener('submit', event => {
    const form = event.target.closest('[data-form="join"]');
    if (!form) return;
    event.preventDefault();
    showToast('Форма заполнена. Для онлайн-подключения нужен игровой сервер.');
});

document.addEventListener('input', event => {
    if (event.target.matches('[data-setting]')) updateSetting(event.target);
});

document.addEventListener('change', event => {
    if (event.target.matches('[data-save-import]')) {
        const file = event.target.files?.[0];
        if (file) importSaves(file);
        event.target.value = '';
        return;
    }
    if (event.target.matches('[data-setting]')) updateSetting(event.target);
});

document.addEventListener('keydown', event => {
    const menuItems = [...document.querySelectorAll('.game-nav .menu-item:not(:disabled)')];
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && menuItems.length) {
        event.preventDefault();
        const index = menuItems.indexOf(event.target);
        const direction = event.key === 'ArrowDown' ? 1 : -1;
        const nextIndex = index < 0 ? (direction > 0 ? 0 : menuItems.length - 1) : (index + direction + menuItems.length) % menuItems.length;
        menuItems[nextIndex].focus();
        return;
    }
    if (event.key === 'Escape' && state.view !== 'home') {
        if (state.loadingTimer !== null) {
            clearTimeout(state.loadingTimer);
            state.loadingTimer = null;
        }
        if (state.view === 'story') {
            updateCurrentSave(`Глава 01 · ${storyScenes[state.storyStep].title}`);
            state.sessionStartedAt = null;
        }
        state.view = 'home';
        state.exitAttempted = false;
        render();
        if (storageReadFailed) showToast('Часть сохранённых данных повреждена или недоступна.');
    }
});

window.addEventListener('pagehide', () => {
    if (state.view === 'story' && state.sessionStartedAt !== null) {
        updateCurrentSave(`Глава 01 · ${storyScenes[state.storyStep].title}`);
        state.sessionStartedAt = null;
    }
});

render();

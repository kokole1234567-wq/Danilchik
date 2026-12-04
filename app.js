(() => {
  'use strict';

  // ==================== WEB AUDIO API SYNTHESIZER ====================
  class TacticalAudio {
    constructor() {
      this.muted = false;
      this.ctx = null;
      this.noiseBuffer = null;
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          this.buildNoiseBuffer();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    buildNoiseBuffer() {
      if (!this.ctx) return;
      const sampleRate = this.ctx.sampleRate;
      const len = Math.floor(sampleRate * 0.7);
      const buf = this.ctx.createBuffer(1, len, sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    playTone(freq, duration = 0.08, type = 'sine', gainVal = 0.09, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    click() {
      this.playTone(980, 0.045, 'triangle', 0.065);
      this.playTone(1420, 0.035, 'sine', 0.038, 0.014);
    }

    tabSwitch() {
      this.playTone(520, 0.06, 'sawtooth', 0.045);
      this.playTone(780, 0.07, 'triangle', 0.055, 0.04);
    }

    xrayToggle(active) {
      if (active) {
        this.playTone(340, 0.12, 'sawtooth', 0.05);
        this.playTone(680, 0.14, 'sine', 0.06, 0.06);
        this.playTone(1240, 0.16, 'sine', 0.05, 0.12);
      } else {
        this.playTone(880, 0.08, 'sine', 0.05);
        this.playTone(440, 0.1, 'triangle', 0.05, 0.05);
      }
    }

    radioBeep() {
      this.playTone(1350, 0.05, 'square', 0.042);
      this.playTone(1750, 0.07, 'square', 0.042, 0.06);
    }

    hitPunch() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
      this.playTone(1280, 0.09, 'sine', 0.07, 0.04);
    }

    candleBlow() {
      const ctx = this.ensureContext();
      if (!ctx || !this.noiseBuffer) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 0.22);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.27);
    }

    crateTick() {
      this.playTone(1120, 0.025, 'triangle', 0.045);
    }

    crateWin() {
      this.playTone(587.33, 0.14, 'triangle', 0.08, 0.0);
      this.playTone(739.99, 0.14, 'triangle', 0.08, 0.1);
      this.playTone(880.0, 0.2, 'triangle', 0.09, 0.2);
      this.playTone(1174.66, 0.45, 'triangle', 0.1, 0.32);
    }

    achievementUnlock() {
      this.playTone(783.99, 0.12, 'sine', 0.075, 0.0);
      this.playTone(1046.5, 0.28, 'triangle', 0.085, 0.09);
    }

    cannonFire() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Sub-bass cannon thump
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(130, now);
      osc.frequency.exponentialRampToValueAtTime(26, now + 0.55);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.62);

      // Filtered noise blast
      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1600, now);
        filter.frequency.exponentialRampToValueAtTime(140, now + 0.55);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.24, now);
        nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
        src.connect(filter);
        filter.connect(nGain);
        nGain.connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.6);
      }

      // Metallic shell casing clink
      this.playTone(1850, 0.16, 'sine', 0.05, 0.36);
      this.playTone(1380, 0.18, 'triangle', 0.04, 0.44);
    }

    battleVictory() {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const boomOsc = ctx.createOscillator();
      const boomGain = ctx.createGain();
      boomOsc.type = 'triangle';
      boomOsc.frequency.setValueAtTime(140, now);
      boomOsc.frequency.exponentialRampToValueAtTime(34, now + 0.45);
      boomGain.gain.setValueAtTime(0.24, now);
      boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
      boomOsc.connect(boomGain);
      boomGain.connect(ctx.destination);
      boomOsc.start(now);
      boomOsc.stop(now + 0.5);

      const notes = [
        { f: 523.25, d: 0.16, t: 0.08 },
        { f: 659.25, d: 0.16, t: 0.22 },
        { f: 783.99, d: 0.18, t: 0.36 },
        { f: 1046.5, d: 0.55, t: 0.52 },
        { f: 783.99, d: 0.55, t: 0.52 },
        { f: 659.25, d: 0.55, t: 0.52 },
      ];
      notes.forEach((n) => this.playTone(n.f, n.d, 'triangle', 0.09, n.t));
    }
  }

  const audio = new TacticalAudio();

  // ==================== DATA ====================
  const MODIFICATIONS = [
    {
      id: 'helmet',
      tier: 'УРОВЕНЬ I • ЖИВУЧЕСТЬ',
      name: 'Шлем спецсвязи Z',
      icon: '🪖',
      bonus: '+450 мм защита от стресса',
      statBoost: '+450 к броне',
      desc: 'Тактический шлем с шумоподавлением и гарнитурой. Отсекает любой негатив и усиливает входящие поздравления.',
      installed: true,
    },
    {
      id: 'kickbox',
      tier: 'УРОВЕНЬ I • МОБИЛЬНОСТЬ',
      name: 'Закалка кикбоксинга',
      icon: '⚡',
      bonus: '+35% скорость реакции',
      statBoost: '+35% реакция',
      desc: 'Спецподготовка корпуса и ног для доминирования на тренировках и спаррингах в 2026 году.',
      installed: true,
    },
    {
      id: 'gloves',
      tier: 'УРОВЕНЬ II • ОГНЕВАЯ МОЩЬ',
      name: 'Перчатки Everlast Mk.II',
      icon: '🥊',
      bonus: '+152 мм кумулятивный хук',
      statBoost: '+152 мм пробитие',
      desc: 'Усиленная ударная мощь для моментального пробития любых преград и побед на ринге.',
      installed: true,
    },
    {
      id: 'cake',
      tier: 'УРОВЕНЬ II • СПЕЦСНАРЯД',
      name: 'Торт Кумулятивный',
      icon: '🎂',
      bonus: '1000 мм кремовое пробитие',
      statBoost: '+1000 к настроению',
      desc: 'Праздничный снаряд с повышенным содержанием эндорфинов и пятикратным залпом свечей.',
      installed: true,
    },
    {
      id: 'turbo',
      tier: 'УРОВЕНЬ III • ДВИГАТЕЛЬ',
      name: 'Турбонаддув удачи',
      icon: '🚀',
      bonus: '+Mach 2.4 к скорости',
      statBoost: '+Mach 2.4 форсаж',
      desc: 'Форсажная камера для мгновенного выхода на орбиту успеха, здоровья и крутых свершений.',
      installed: true,
    },
    {
      id: 'thermal',
      tier: 'УРОВЕНЬ III • ОПТИКА',
      name: 'Тепловизор Ирочки 2-го пок.',
      icon: '🎯',
      bonus: 'Обнаружение целей: 100%',
      statBoost: '5000°C лазер',
      desc: 'Совместная система целеуказания звена: мгновенно подсвечивает лучшие подарки и союзников.',
      installed: true,
    },
    {
      id: 'armor',
      tier: 'УРОВЕНЬ IV • БРОНЯ',
      name: 'Броня именинника (ERA)',
      icon: '🛡️',
      bonus: '100% рикошет проблем',
      statBoost: 'Неуязвимость',
      desc: 'Многослойная композитная броня с динамической защитой «Контакт-1». Полный иммунитет к скуке.',
      installed: true,
    },
    {
      id: 'turms',
      tier: 'УРОВЕНЬ IV • ТЯЖЁЛАЯ ТЕХНИКА',
      name: 'Боевой модуль T-72AV',
      icon: '🔥',
      bonus: '125-мм 2А46М-1 в ангаре',
      statBoost: 'ОБТ БР 10.3',
      desc: 'Личный премиум-танк T-72AV (TURMS-T) в сирийском камуфляже с возможностью 3D-осмотра и залпа.',
      installed: true,
    },
  ];

  const CREW_SKILLS = [
    { role: 'КОМАНДИР', name: 'Лидерство и харизма', level: '5 / 5 ★', pct: 100, note: '+200% к боевому духу всего отряда друзей', demo: 'Командир Данильчик поднял мораль всего звена до максимума!' },
    { role: 'УДАРНИК', name: 'Мощность хука (152 мм)', level: '5 / 5 ★', pct: 100, note: 'Сокрушительный аргумент в кикбоксинге и жизни', demo: 'Провёл спарринг-серию: 100% точность и сокрушительный хук!' },
    { role: 'ЗАРЯЖАЮЩИЙ', name: 'Скорость перезарядки тостов', level: '5 / 5 ★', pct: 100, note: 'Базовая перезарядка 1.2 сек при квалификации АС', demo: 'Тост заряжен за 1.2 сек — бокалы на изготовку!' },
    { role: 'МЕХВОД', name: 'Выносливость на тусовке', level: '5 / 5 ★', pct: 100, note: 'Держит строй до самого рассвета без потери формы', demo: 'Запас энергии 100% — полный вперёд до утра!' },
    { role: 'НАВОДЧИК', name: 'Зоркость (поиск подарков)', level: '5 / 5 ★', pct: 100, note: 'Обнаруживает лучшие сюрпризы на дистанции 10 км', demo: 'Лазерный дальномер зафиксировал главный подарок T-72AV!' },
    { role: 'ЗВЕНО №1', name: 'Координация с Ирочкой', level: '5 / 5 ★', pct: 100, note: 'Мгновенное прикрытие с воздуха звеном 4 × Су-57', demo: 'Ирочка подтвердила прикрытие с неба — небо чистое!' },
  ];

  const MEDALS = [
    {
      title: 'Герой Дня Рождения',
      ribbon: 'from-amber-500 via-yellow-300 to-amber-600',
      icon: '🏅',
      desc: 'Высшая награда за безупречное празднование и максимальный уровень харизмы.',
      date: 'ДР 2026',
    },
    {
      title: 'Непробиваемый боец',
      ribbon: 'from-cyan-500 via-sky-300 to-blue-600',
      icon: '🛡️',
      desc: 'За 1000+ успешных рикошетов от жизненных трудностей без потери позитива.',
      date: 'МАРШАЛ',
    },
    {
      title: 'Легенда Ринга',
      ribbon: 'from-rose-500 via-amber-400 to-rose-700',
      icon: '🥊',
      desc: 'За серию побед в кикбоксинге, железную дисциплину и стальной характер.',
      date: 'ЧЕМПИОН',
    },
    {
      title: 'Мастер Праздника',
      ribbon: 'from-emerald-500 via-cyan-300 to-emerald-700',
      icon: '🎖️',
      desc: 'За организацию идеальной атмосферы и 100% заполненную шкалу веселья.',
      date: 'АС ★',
    },
    {
      title: 'Командир T-72AV',
      ribbon: 'from-amber-600 via-orange-300 to-yellow-600',
      icon: '🏆',
      desc: 'За получение элитного премиум ОБТ T-72AV (TURMS-T) в личный 3D-ангар.',
      date: 'БР 10.3',
    },
    {
      title: 'Элита Звена',
      ribbon: 'from-rose-600 via-white to-sky-500',
      icon: '✈️',
      desc: 'За нерушимое боевое братство с супер-союзником Ирочкой и прикрытие Су-57.',
      date: 'ЗВЕНО №1',
    },
  ];

  const SITE_ACHIEVEMENTS = [
    { id: 'enter_hangar', title: 'Прибытие в ангар', desc: 'Войти в праздничный ангар Данильчика', icon: '🚪' },
    { id: 'xray_analyst', title: 'Рентгенолог-тактик', desc: 'Включить Рентген брони или Тепловизор', icon: '📡' },
    { id: 'wingman', title: 'Супер-союзник', desc: 'Осмотреть Ирочку в главном ангаре', icon: '⚡' },
    { id: 'cake_wish', title: 'Загадай желание', desc: 'Задуть все 5 свечей на Боевом Торте', icon: '🎂' },
    { id: 'lucky_box', title: 'Счастливый трофей', desc: 'Открыть трофейный ящик в рулетке', icon: '🎰' },
    { id: 'tank_owner', title: 'Владелец TURMS-T', desc: 'Открыть 3D-инспектор танка T-72AV', icon: '🛡️' },
    { id: 'cannon_salute', title: 'Орудие к бою!', desc: 'Сделать залп из 125-мм пушки в 3D', icon: '🔥' },
    { id: 'battle_victory', title: 'Маршал Праздника', desc: 'Нажать кнопку «В БОЙ! (ОТПРАЗДНОВАТЬ)»', icon: '⚔️' },
  ];

  const INITIAL_CHAT = [
    { tag: '[СИСТЕМА]', color: 'text-amber-400', text: 'Данильчик уничтожил Плохое Настроение' },
    { tag: '[ИРОЧКА]', color: 'text-rose-400', text: 'С Днём Рождения, Данильчик! Прикрываю с неба и держу лазер наготове! ⚡' },
    { tag: '[ДРУЗЬЯ]', color: 'text-cyan-300', text: 'Заряжаем салют на максимум! Подарок T-72AV уже ждёт в ангаре!' },
    { tag: '[ШТАБ]', color: 'text-emerald-400', text: 'Разрешение на празднование подтверждено. Приятного полёта!' },
  ];

  const AUTO_FEED = [
    { tag: '[СИСТЕМА]', color: 'text-amber-400', text: 'Данильчик получил +100 к удаче (Крит!)' },
    { tag: '[ИРОЧКА]', color: 'text-rose-400', text: 'Ирочка сбила все хмурые тучи над ангаром (Эскорт Су-57) ✈️' },
    { tag: '[ОТРЯД]', color: 'text-sky-300', text: 'Подкрепление с подарками прибыло на точку А!' },
    { tag: '[СИСТЕМА]', color: 'text-amber-400', text: 'Скука уничтожена точным попаданием 152-мм хука' },
    { tag: '[ДРУЗЬЯ]', color: 'text-cyan-300', text: 'Наливаем топливо в бокалы, курс на победу в 2026!' },
  ];

  const TOAST_PRESETS = [
    'За безупречное здоровье, стальной пресс и сокрушительные победы в кикбоксинге!',
    'Пусть броня характера отражает любые трудности с вероятностью 100% рикошета!',
    'За верных друзей рядом и таких же преданных, огненных союзниц, как Ирочка!',
    'Пусть каждый день 2026 года приносит +500% к удаче, энергии и кайфу!',
    'За командира Данильчика — только вверх, на полных оборотах и без тормозов!',
  ];

  const TROPHY_PRIZES = [
    { icon: '🦅', name: '+5 000 Орлов', desc: 'Начислено 5 000 Золотых Орлов на счёт ДР!', eagles: 5000, lions: 0, color: 'border-amber-400/60 text-amber-300' },
    { icon: '🦁', name: '+2.5M Львов', desc: 'Серебряные Львы пополнены на 2.5M!', eagles: 0, lions: 2.5, color: 'border-slate-300/60 text-slate-100' },
    { icon: '🥊', name: 'Золотой Хук', desc: 'Ударная мощь +999% на весь 2026 год!', eagles: 1000, lions: 0.5, color: 'border-rose-400/60 text-rose-300' },
    { icon: '🎂', name: 'Бесконечный Торт', desc: 'Запас праздничного крема на 365 дней!', eagles: 1500, lions: 1.0, color: 'border-cyan-400/60 text-cyan-300' },
    { icon: '✈️', name: 'Эскорт Су-57', desc: 'Личное звено Ирочки всегда на прикрытии!', eagles: 2500, lions: 1.0, color: 'border-rose-400/70 text-rose-200' },
    { icon: '🏆', name: 'VIP Удача ДР', desc: 'Джекпот! +10 000 Орлов и тотальный успех!', eagles: 10000, lions: 5.0, color: 'border-amber-300 text-yellow-200' },
  ];

  const HANGAR_UNITS = {
    danilchik: {
      key: 'danilchik',
      mode: 'portrait',
      aspectClass: 'aspect-[176/316]',
      photo: './danilchik.png',
      imgClass: 'w-full h-full object-cover object-[50%_18%] transition-all duration-300',
      alt: 'Данильчик — Маршал ДР',
      badgePrimary: '✨ День Рождения 2026',
      badgePrimaryClass: 'px-3 py-1 rounded-full text-[11px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-400/35',
      badgeSecondary: 'Главный герой',
      badgeSecondaryClass: 'px-3 py-1 rounded-full text-[11px] font-medium bg-white/[0.06] text-slate-300 border border-white/10',
      title: 'С Днём Рождения, Данильчик!',
      subtitle: 'Желаем здоровья, сил, ярких побед и кайфового года',
      subtitleClass: 'text-sm text-amber-300/90 mt-1 font-medium',
      br: 'Именинник ★',
      captionLeft: 'Данильчик',
      captionRight: 'Именинник ★',
      targetTag: 'TARGET: BIRTHDAY_KING',
      bonusTitle: 'ПОЗДРАВЛЕНИЕ',
      bonusValues: '🎂 2026',
      bonusDesc: 'Пусть каждый день приносит мощный заряд энергии, крутые победы над кик-боксингом и жизни, верных друзей рядом и супер-поддержку от Ирочки!',
      actionIcon: '🥊',
      actionLabel: 'Праздничный удар',
      flankLeft: [
        { k: 'КАЛИБР', v: '152 мм ХУК', c: 'text-cyan-300' },
        { k: 'ШЛЕМ', v: 'Z // 450 мм', c: 'text-amber-300' },
        { k: 'ЭКИПИРОВКА', v: 'EVERLAST', c: 'text-emerald-300' },
      ],
      flankRight: [
        { k: 'ЗДОРОВЬЕ', v: '100% ПИК', c: 'text-emerald-300' },
        { k: 'СКОРОСТЬ', v: 'MACH 2.4', c: 'text-sky-300' },
        { k: 'СТАТУС', v: 'ЧЕМПИОН ★', c: 'text-amber-300' },
      ],
      stats: [
        { label: 'Калибр хука', value: '152 мм', valueClass: 'text-cyan-300', barClass: 'bg-cyan-400', width: '96%' },
        { label: 'Бронепробитие торта', value: '1000 мм', valueClass: 'text-amber-400', barClass: 'bg-amber-400', width: '100%' },
        { label: 'Скорость веселья', value: 'Mach 2.4', valueClass: 'text-sky-300', barClass: 'bg-sky-400', width: '92%' },
        { label: 'Перезарядка бокала', value: '1.2 сек', valueClass: 'text-emerald-400', barClass: 'bg-emerald-400', width: '94%' },
        { label: 'Защита', value: 'Шлем Z — 450мм', valueClass: 'text-cyan-300', barClass: 'bg-gradient-to-r from-cyan-400 to-amber-400', width: '98%' },
      ],
      xrayPins: [
        { pos: 'top: 16%; left: 6%;', dotClass: '', tagClass: '', titleClass: 'text-cyan-300', title: 'Шлем Z: 450мм', desc: '(Рикошет от проблем)' },
        { pos: 'top: 50%; right: 6%;', dotClass: 'bg-amber-400 shadow-[0_0_10px_#f59e0b]', tagClass: 'border-amber-400/70', titleClass: 'text-amber-300', title: 'Перчатки Everlast', desc: 'Кумулятивный урон 152 мм' },
        { pos: 'bottom: 20%; left: 6%;', dotClass: '', tagClass: '', titleClass: 'text-cyan-300', title: 'Майка Чемпиона', desc: '+100 к харизме и силе' },
      ],
    },
    irochka: {
      key: 'irochka',
      mode: 'portrait',
      aspectClass: 'aspect-square',
      photo: './irochka.jpg',
      imgClass: 'w-full h-full object-cover object-[50%_14%] transition-all duration-300',
      alt: 'Ирочка — Подруга Данильчика, Супер-Союзник',
      badgePrimary: '⚡ Супер-Союзник',
      badgePrimaryClass: 'px-3 py-1 rounded-full text-[11px] font-semibold bg-rose-500/20 text-rose-300 border border-rose-400/35',
      badgeSecondary: 'Поддержка №1',
      badgeSecondaryClass: 'px-3 py-1 rounded-full text-[11px] font-medium bg-white/[0.06] text-slate-300 border border-white/10',
      title: 'Ирочка — Командир поддержки',
      subtitle: 'Всегда рядом и заряжает на победы!',
      subtitleClass: 'text-sm text-rose-300/90 mt-1 font-medium',
      br: 'Супер-Союзник ⚡',
      captionLeft: 'Ирочка',
      captionRight: 'Супер-Союзник ⚡',
      targetTag: 'TARGET: SUPER_ALLY_IROCHKA',
      bonusTitle: 'СИЛА ПОДДЕРЖКИ',
      bonusValues: '+999% ⚡',
      bonusDesc: 'Личный элитный ведомый Данильчика. Испепеляет любые проблемы лазерным взглядом и гарантирует +1000 к боевому духу в 2026 году!',
      actionIcon: '⚡',
      actionLabel: 'Лазер и Су-57',
      flankLeft: [
        { k: 'ЛАЗЕР', v: '5000 °C', c: 'text-rose-300' },
        { k: 'ЭСКОРТ', v: '4 × СУ-57', c: 'text-cyan-300' },
        { k: 'АУРА', v: 'ТРИКОЛОР', c: 'text-amber-300' },
      ],
      flankRight: [
        { k: 'ПОДДЕРЖКА', v: '100% MAX', c: 'text-amber-300' },
        { k: 'АНТИ-КРИНЖ', v: '999 мм', c: 'text-emerald-300' },
        { k: 'МОРАЛЬ', v: '+500% ❤️', c: 'text-rose-300' },
      ],
      stats: [
        { label: 'Лазерное зрение', value: '5000 °C', valueClass: 'text-rose-400', barClass: 'bg-rose-500', width: '100%' },
        { label: 'Поддержка Данильчика', value: 'MAX 100%', valueClass: 'text-amber-400', barClass: 'bg-amber-400', width: '100%' },
        { label: 'Эскорт истребителей', value: '4 × Су-57', valueClass: 'text-cyan-300', barClass: 'bg-cyan-400', width: '96%' },
        { label: 'Защита от кринжа', value: '999 мм', valueClass: 'text-emerald-400', barClass: 'bg-emerald-400', width: '99%' },
        { label: 'Плащ-триколор', value: 'Мораль +500%', valueClass: 'text-sky-300', barClass: 'bg-gradient-to-r from-rose-500 via-amber-400 to-cyan-400', width: '100%' },
      ],
      xrayPins: [
        { pos: 'top: 18%; left: 10%;', dotClass: 'bg-rose-500 shadow-[0_0_12px_#f43f5e]', tagClass: 'border-rose-400/80', titleClass: 'text-rose-300', title: 'Лазерный взгляд: 5000°C', desc: 'Аннигиляция скуки и хейтеров' },
        { pos: 'top: 44%; right: 8%;', dotClass: 'bg-amber-400 shadow-[0_0_10px_#f59e0b]', tagClass: 'border-amber-400/70', titleClass: 'text-amber-300', title: 'Золотые эполеты', desc: 'Броня командира звена' },
        { pos: 'bottom: 16%; left: 12%;', dotClass: '', tagClass: '', titleClass: 'text-cyan-300', title: 'Плащ-триколор', desc: 'Аура поддержки Данильчика' },
      ],
    },
    t72av: {
      key: 't72av',
      mode: 't72',
      badgePrimary: 'ПОДАРОК 3D',
      badgePrimaryClass: 'px-1.5 py-0.5 text-[10px] font-hud font-bold bg-amber-500 text-navy-950 tracking-wider',
      badgeSecondary: 'РАНГ VI',
      badgeSecondaryClass: 'px-1.5 py-0.5 text-[10px] font-hud font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/40',
      title: 'T-72AV (TURMS-T)',
      subtitle: 'Премиум основной боевой танк',
      subtitleClass: 'text-[11px] font-hud text-amber-400 uppercase tracking-wider',
      br: 'БР 10.3',
      targetTag: 'TARGET: T72AV_TURMS_3D',
      bonusTitle: 'ПРАЗДНИЧНЫЙ 3D-БОНУС',
      bonusValues: '+100% 3D / 125-ММ',
      bonusDesc: 'Включает новогодний деревянный 3D-ангар, панорамный обзор 360°, тепловизор и залп из пушки!',
      actionIcon: '🚀',
      actionLabel: 'ОТКРЫТЬ 3D-ИНСПЕКТОР',
      stats: [
        { label: 'Орудие', value: '125 мм 2А46М-1', valueClass: 'text-amber-400', barClass: 'bg-amber-400', width: '96%' },
        { label: 'Броня ДЗ', value: '«Контакт-1»', valueClass: 'text-cyan-300', barClass: 'bg-cyan-400', width: '92%' },
        { label: 'Бронепробитие', value: '457 мм (3БМ42)', valueClass: 'text-sky-300', barClass: 'bg-sky-400', width: '94%' },
        { label: 'Прицел наводчика', value: 'ТПВ 2-го пок.', valueClass: 'text-emerald-400', barClass: 'bg-emerald-400', width: '98%' },
        { label: 'Мощность двигателя', value: '780 л.с.', valueClass: 'text-amber-300', barClass: 'bg-gradient-to-r from-amber-500 to-cyan-400', width: '88%' },
      ],
      xrayPins: [
        { pos: 'top: 22%; left: 12%;', dotClass: '', tagClass: '', titleClass: 'text-cyan-300', title: '125-мм 2А46М-1', desc: 'Готова к праздничному залпу' },
        { pos: 'top: 52%; right: 10%;', dotClass: 'bg-amber-400 shadow-[0_0_10px_#f59e0b]', tagClass: 'border-amber-400/70', titleClass: 'text-amber-300', title: 'ДЗ «Контакт-1»', desc: 'Защита корпуса и башни' },
      ],
    },
    cake: {
      key: 'cake',
      mode: 'cake',
      badgePrimary: 'СПЕЦСНАРЯД',
      badgePrimaryClass: 'px-1.5 py-0.5 text-[10px] font-hud font-bold bg-cyan-400 text-navy-950 tracking-wider',
      badgeSecondary: 'РАНГ X',
      badgeSecondaryClass: 'px-1.5 py-0.5 text-[10px] font-hud font-bold bg-amber-500/20 text-amber-300 border border-amber-400/40',
      title: 'БОЕВОЙ ТОРТ Mk.I',
      subtitle: 'Кумулятивно-кремовая установка',
      subtitleClass: 'text-[11px] font-hud text-cyan-300 uppercase tracking-wider',
      br: 'БР 10.0',
      targetTag: 'TARGET: BIRTHDAY_CAKE',
      bonusTitle: 'РЕЖИМ ЗАГАДЫВАНИЯ ЖЕЛАНИЯ',
      bonusValues: '5 СВЕЧЕЙ • +100% КРЕМА',
      bonusDesc: 'Интерактивный торт: нажми на все 5 горящих свечей в центре экрана, чтобы задуть их и получить салют!',
      actionIcon: '🌬️',
      actionLabel: 'ЗАДУТЬ ВСЕ СВЕЧИ ЗАЛПОМ',
      stats: [
        { label: 'Кремопробитие', value: '1000 мм', valueClass: 'text-amber-400', barClass: 'bg-amber-400', width: '100%' },
        { label: 'Свечи зажигания', value: '5 × Плазменные', valueClass: 'text-cyan-300', barClass: 'bg-cyan-400', width: '95%' },
        { label: 'Шоколадная броня', value: '3 яруса', valueClass: 'text-rose-300', barClass: 'bg-rose-400', width: '92%' },
        { label: 'Эндорфиновый урон', value: '+9999 ед.', valueClass: 'text-emerald-400', barClass: 'bg-emerald-400', width: '100%' },
      ],
      xrayPins: [
        { pos: 'top: 22%; left: 16%;', dotClass: 'bg-amber-400', tagClass: 'border-amber-400/70', titleClass: 'text-amber-300', title: 'Залповые свечи', desc: 'Нажми на огоньки для желания' },
      ],
    },
    trophy: {
      key: 'trophy',
      mode: 'trophy',
      badgePrimary: 'РУЛЕТКА ДР',
      badgePrimaryClass: 'px-1.5 py-0.5 text-[10px] font-hud font-bold bg-emerald-400 text-navy-950 tracking-wider',
      badgeSecondary: 'VIP ЯЩИК',
      badgeSecondaryClass: 'px-1.5 py-0.5 text-[10px] font-hud font-bold bg-amber-500/20 text-amber-300 border border-amber-400/40',
      title: 'МЕШОК ПОДАРКОВ',
      subtitle: 'Генератор трофеев и удачи',
      subtitleClass: 'text-[11px] font-hud text-emerald-400 uppercase tracking-wider',
      br: 'БР 11.3',
      targetTag: 'TARGET: TROPHY_ROULETTE',
      bonusTitle: 'ГАРАНТИРОВАННЫЙ ДРОП',
      bonusValues: '100% ШАНС ПОБЕДЫ',
      bonusDesc: 'Бесплатная боевая рулетка без доната: крути и пополняй баланс Орлов, Львов и праздничных баффов!',
      actionIcon: '🎰',
      actionLabel: 'КРУТИТЬ ТРОФЕЙНЫЙ ЯЩИК',
      stats: [
        { label: 'Шанс редкого дропа', value: '100% (ДР Бафф)', valueClass: 'text-emerald-400', barClass: 'bg-emerald-400', width: '100%' },
        { label: 'Золотые Орлы', value: 'до +10 000', valueClass: 'text-amber-400', barClass: 'bg-amber-400', width: '96%' },
        { label: 'Серебряные Львы', value: 'до +5.0M', valueClass: 'text-slate-200', barClass: 'bg-sky-400', width: '92%' },
        { label: 'Кринж в ящиках', value: '0.00%', valueClass: 'text-cyan-300', barClass: 'bg-cyan-400', width: '100%' },
      ],
      xrayPins: [
        { pos: 'top: 25%; right: 12%;', dotClass: 'bg-emerald-400', tagClass: 'border-emerald-400/70', titleClass: 'text-emerald-300', title: 'Гарант удачи', desc: 'Без проигрышных слотов' },
      ],
    },
  };

  // ==================== DOM ELEMENTS ====================
  const soundToggleBtn = document.getElementById('sound-toggle');
  const soundIcon = document.getElementById('sound-icon');
  const soundLabel = document.getElementById('sound-label');
  const navTabs = document.querySelectorAll('.nav-tab');
  const tabPanels = document.querySelectorAll('.tab-panel');
  const xrayBtn = document.getElementById('xray-toggle-btn');
  const thermalBtn = document.getElementById('thermal-toggle-btn');
  const viewportFrame = document.getElementById('viewport-frame');
  const xrayStatusBadge = document.getElementById('xray-status-badge');
  const chatLogEl = document.getElementById('battle-chat-log');
  const chatSendForm = document.getElementById('chat-send-form');
  const chatCustomInput = document.getElementById('chat-custom-input');
  const toastGenBtn = document.getElementById('toast-gen-btn');
  const radioBtns = document.querySelectorAll('.radio-btn');
  const crewSlots = document.querySelectorAll('.crew-slot');
  const activeUnitName = document.getElementById('active-unit-name');
  const activeUnitDesc = document.getElementById('active-unit-desc');
  const toBattleBtn = document.getElementById('to-battle-btn');
  const victoryModal = document.getElementById('victory-modal');
  const closeVictoryBtn = document.getElementById('close-victory-btn');
  const moreConfettiBtn = document.getElementById('more-confetti-btn');
  const appShell = document.getElementById('app-shell');
  const fpsCounter = document.getElementById('fps-counter');
  const eaglesCountEl = document.getElementById('eagles-count');
  const lionsCountEl = document.getElementById('lions-count');
  const navAchBadge = document.getElementById('nav-ach-badge');
  const achProgressPill = document.getElementById('ach-progress-pill');
  const achToastContainer = document.getElementById('achievement-toast-container');

  // Hangar Stage Elements
  const stageAmbientBg = document.getElementById('stage-ambient-bg');
  const stagePortraitView = document.getElementById('stage-portrait-view');
  const stageT72View = document.getElementById('stage-t72-view');
  const stageCakeView = document.getElementById('stage-cake-view');
  const stageTrophyView = document.getElementById('stage-trophy-view');
  const portraitCardWrap = document.getElementById('portrait-card-wrap');
  const stageFlankLeft = document.getElementById('stage-flank-left');
  const stageFlankRight = document.getElementById('stage-flank-right');
  const portraitCaption = document.getElementById('portrait-caption');
  const stageOpen3dBtn = document.getElementById('stage-open-3d-btn');
  const jetFlybyLayer = document.getElementById('jet-flyby-layer');

  const heroPhoto = document.getElementById('hero-photo');
  const unitScanFlash = document.getElementById('unit-scan-flash');
  const unitBadgePrimary = document.getElementById('unit-badge-primary');
  const unitBadgeSecondary = document.getElementById('unit-badge-secondary');
  const unitTitle = document.getElementById('unit-title');
  const unitSubtitle = document.getElementById('unit-subtitle');
  const unitBr = document.getElementById('unit-br');
  const unitStatsList = document.getElementById('unit-stats-list');
  const unitBonusTitle = document.getElementById('unit-bonus-title');
  const unitBonusValues = document.getElementById('unit-bonus-values');
  const unitBonusDesc = document.getElementById('unit-bonus-desc');
  const unitSpecialBtn = document.getElementById('unit-special-action-btn');
  const unitSpecialIcon = document.getElementById('unit-special-icon');
  const unitSpecialLabel = document.getElementById('unit-special-label');
  const xrayPinsContainer = document.getElementById('xray-pins-container');
  const viewportTargetTag = document.getElementById('viewport-target-tag');
  const unitSwitchBtns = document.querySelectorAll('.unit-switch-btn');
  const radioIrochkaBtn = document.getElementById('radio-irochka-btn');

  let currentUnitKey = 'danilchik';
  let eaglesBalance = 99999;
  let lionsBalance = 50.0;
  let toastCursor = 0;

  // ==================== ACHIEVEMENTS ENGINE ====================
  const unlockedAchievements = new Set();

  function renderSiteAchievements() {
    const grid = document.getElementById('site-achievements-grid');
    if (navAchBadge) navAchBadge.textContent = `${unlockedAchievements.size}/${SITE_ACHIEVEMENTS.length}`;
    if (achProgressPill) achProgressPill.textContent = `ИСПЫТАНИЯ АНГАРА: ${unlockedAchievements.size} / ${SITE_ACHIEVEMENTS.length}`;
    if (!grid) return;

    grid.innerHTML = SITE_ACHIEVEMENTS.map((a) => {
      const done = unlockedAchievements.has(a.id);
      return `
        <div class="p-3 rounded border transition ${
          done
            ? 'bg-emerald-500/10 border-emerald-400/50 shadow-[0_0_16px_rgba(16,185,129,0.15)]'
            : 'bg-navy-950/75 border-slate-700/60 opacity-70'
        }">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-xl">${a.icon}</span>
            <span class="font-hud text-[9px] font-bold px-1.5 py-0.5 rounded-sm ${
              done ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40' : 'bg-slate-800 text-slate-400'
            }">${done ? 'ВЫПОЛНЕНО ✓' : 'ЗАКРЫТО'}</span>
          </div>
          <div class="font-hud font-bold text-xs text-white">${a.title}</div>
          <div class="text-[11px] text-slate-400 mt-0.5 leading-snug">${a.desc}</div>
        </div>
      `;
    }).join('');
  }

  function unlockAchievement(id) {
    if (unlockedAchievements.has(id)) return;
    const item = SITE_ACHIEVEMENTS.find((a) => a.id === id);
    if (!item) return;

    unlockedAchievements.add(id);
    renderSiteAchievements();
    audio.achievementUnlock();

    if (achToastContainer) {
      const toast = document.createElement('div');
      toast.className = 'achievement-toast-in pointer-events-auto bg-navy-950/95 border border-amber-400/80 rounded p-3 shadow-[0_10px_30px_rgba(0,0,0,0.8),0_0_20px_rgba(245,158,11,0.28)] flex items-center gap-3';
      toast.innerHTML = `
        <div class="w-10 h-10 shrink-0 rounded bg-amber-500/20 border border-amber-400/60 flex items-center justify-center text-xl">${item.icon}</div>
        <div class="min-w-0">
          <div class="font-hud text-[9px] font-bold tracking-widest text-amber-300 uppercase">🏆 ДОСТИЖЕНИЕ ПОЛУЧЕНО (${unlockedAchievements.size}/${SITE_ACHIEVEMENTS.length})</div>
          <div class="font-hud font-bold text-xs text-white truncate">${item.title}</div>
          <div class="text-[10px] text-slate-300 truncate">${item.desc}</div>
        </div>
      `;
      achToastContainer.appendChild(toast);
      setTimeout(() => {
        toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-10px)';
        setTimeout(() => toast.remove(), 340);
      }, 2600);
    }
  }

  renderSiteAchievements();

  // ==================== AMBIENT BACKGROUND SPARKS CANVAS ====================
  (function initBgSparks() {
    const canvas = document.getElementById('bg-sparks-canvas');
    if (!canvas) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = 0;
    let h = 0;

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const sparks = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.9 + Math.random() * 1.8,
      vy: 0.14 + Math.random() * 0.28,
      vx: (Math.random() - 0.5) * 0.18,
      alpha: 0.22 + Math.random() * 0.45,
      color: i % 3 === 0 ? '251, 191, 36' : i % 3 === 1 ? '0, 229, 255' : '244, 63, 94',
    }));

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        s.y -= s.vy;
        s.x += s.vx;
        if (s.y < -10) {
          s.y = h + 10;
          s.x = Math.random() * w;
        }
        if (s.x < -10) s.x = w + 10;
        if (s.x > w + 10) s.x = -10;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.color}, ${s.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  })();

  // ==================== VISUAL HANGAR EFFECTS ====================
  function spawnHitPopup(text, colorClass = 'text-amber-300') {
    if (!viewportFrame) return;
    const pop = document.createElement('div');
    pop.className = `hit-float-popup text-sm sm:text-base px-2.5 py-1 bg-navy-950/90 border border-amber-400/60 rounded-sm ${colorClass}`;
    pop.style.left = `${42 + Math.random() * 16}%`;
    pop.style.top = `${28 + Math.random() * 18}%`;
    pop.textContent = text;
    viewportFrame.appendChild(pop);
    setTimeout(() => pop.remove(), 1150);
  }

  function triggerSu57Flyby() {
    if (!jetFlybyLayer) return;
    for (let i = 0; i < 2; i++) {
      const jet = document.createElement('div');
      jet.className = 'su57-flyby absolute left-0 flex items-center gap-1';
      jet.style.top = `${16 + i * 16}%`;
      jet.style.animationDelay = `${i * 0.14}s`;
      jet.innerHTML = `
        <div class="w-24 h-0.5 bg-gradient-to-r from-transparent via-rose-400 to-amber-300 opacity-80"></div>
        <span class="text-lg drop-shadow-[0_0_8px_rgba(244,63,94,0.9)]">✈️</span>
      `;
      jetFlybyLayer.appendChild(jet);
      setTimeout(() => jet.remove(), 1600);
    }
  }

  // ==================== HANGAR RENDERING ====================
  function renderFlanks(container, items) {
    if (!container) return;
    container.innerHTML = (items || [])
      .map(
        (it) => `
      <div class="bg-navy-950/85 border border-cyan-500/30 px-2.5 py-1.5 rounded-sm backdrop-blur-sm">
        <div class="text-[9px] text-slate-400 tracking-wider">${it.k}</div>
        <div class="font-bold text-[11px] ${it.c}">${it.v}</div>
      </div>
    `
      )
      .join('');
  }

  function renderHangarUnit(unitKey, syncSlot = true, animate = true) {
    const unit = HANGAR_UNITS[unitKey];
    if (!unit) return;
    const isChanged = currentUnitKey !== unitKey;
    currentUnitKey = unitKey;

    if (unitKey === 'irochka') {
      unlockAchievement('wingman');
    }

    // Stage Mode Switching
    if (stagePortraitView) {
      stagePortraitView.classList.toggle('hidden', unit.mode !== 'portrait');
      stagePortraitView.classList.toggle('flex', unit.mode === 'portrait');
    }
    if (stageT72View) {
      stageT72View.classList.toggle('hidden', unit.mode !== 't72');
      stageT72View.classList.toggle('flex', unit.mode === 't72');
    }
    if (stageCakeView) {
      stageCakeView.classList.toggle('hidden', unit.mode !== 'cake');
      stageCakeView.classList.toggle('flex', unit.mode === 'cake');
    }
    if (stageTrophyView) {
      stageTrophyView.classList.toggle('hidden', unit.mode !== 'trophy');
      stageTrophyView.classList.toggle('flex', unit.mode === 'trophy');
    }

    if (viewportFrame) {
      viewportFrame.classList.toggle('portrait-viewport', unit.mode === 'portrait');
      viewportFrame.classList.toggle('irochka-viewport', unitKey === 'irochka');
      viewportFrame.classList.toggle('t72-viewport', unitKey === 't72av');
    }

    if (unit.mode === 'portrait') {
      if (heroPhoto) {
        heroPhoto.src = unit.photo;
        heroPhoto.alt = unit.alt;
        heroPhoto.className = unit.imgClass;
      }
      if (stageAmbientBg) stageAmbientBg.src = unit.photo;

      if (portraitCardWrap) {
        portraitCardWrap.className = 'portrait-pedestal-card relative w-full h-full cursor-pointer';
      }
      if (portraitCaption) {
        portraitCaption.innerHTML = `
          <span class="px-3 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-white font-medium">${unit.captionLeft}</span>
          <span class="px-3 py-1 rounded-full bg-amber-500/20 backdrop-blur-md border border-amber-400/40 text-amber-200 font-medium">${unit.captionRight}</span>
        `;
      }
      renderFlanks(stageFlankLeft, unit.flankLeft);
      renderFlanks(stageFlankRight, unit.flankRight);

      if (animate && isChanged && portraitCardWrap) {
        portraitCardWrap.classList.remove('unit-switch-anim');
        void portraitCardWrap.offsetWidth;
        portraitCardWrap.classList.add('unit-switch-anim');
      }
    } else if (stageAmbientBg) {
      stageAmbientBg.src = './danilchik.png';
    }

    if (animate && isChanged && unitScanFlash) {
      unitScanFlash.classList.add('hidden');
      void unitScanFlash.offsetWidth;
      unitScanFlash.classList.remove('hidden');
    }

    // Greeting Card Update
    if (unitBadgePrimary) {
      unitBadgePrimary.textContent = unit.badgePrimary;
      unitBadgePrimary.className = unit.badgePrimaryClass;
    }
    if (unitBadgeSecondary) {
      unitBadgeSecondary.textContent = unit.badgeSecondary;
      unitBadgeSecondary.className = unit.badgeSecondaryClass;
    }
    if (unitTitle) unitTitle.textContent = unit.title;
    if (unitSubtitle) {
      unitSubtitle.textContent = unit.subtitle;
      unitSubtitle.className = unit.subtitleClass;
    }
    if (unitBr) unitBr.textContent = unit.br;
    if (viewportTargetTag) viewportTargetTag.textContent = unit.targetTag;
    if (unitBonusTitle) unitBonusTitle.textContent = unit.bonusTitle;
    if (unitBonusValues) unitBonusValues.textContent = unit.bonusValues;
    if (unitBonusDesc) unitBonusDesc.textContent = unit.bonusDesc;
    if (unitSpecialIcon) unitSpecialIcon.textContent = unit.actionIcon;
    if (unitSpecialLabel) unitSpecialLabel.textContent = unit.actionLabel;

    if (unitStatsList && unit.stats) {
      unitStatsList.innerHTML = unit.stats
        .slice(0, 4)
        .map(
          (st) => `
        <div class="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10">
          <div class="text-[11px] text-slate-400 truncate">${st.label}</div>
          <div class="text-xs sm:text-sm font-semibold ${st.valueClass} mt-0.5 truncate">${st.value}</div>
        </div>
      `
        )
        .join('');
    }

    if (xrayPinsContainer) {
      xrayPinsContainer.innerHTML = (unit.xrayPins || [])
        .map(
          (pin) => `
        <div class="xray-pin" style="${pin.pos}">
          <div class="xray-dot ${pin.dotClass}"></div>
          <div class="xray-tag ${pin.tagClass}">
            <span class="${pin.titleClass} font-bold">${pin.title}</span>
            <span class="block text-[10px] text-slate-200">${pin.desc}</span>
          </div>
        </div>
      `
        )
        .join('');
    }

    // Top Unit Switcher Pills
    unitSwitchBtns.forEach((btn) => {
      const active = btn.dataset.unit === unitKey;
      btn.classList.toggle('active', active);
      btn.classList.toggle('irochka-active', active && unitKey === 'irochka');
      btn.classList.toggle('amber-active', active && unitKey === 't72av');
    });

    if (syncSlot) {
      const targetSlot = document.querySelector(`.crew-slot[data-unit="${unitKey}"]`);
      if (targetSlot) {
        crewSlots.forEach((s) => s.classList.remove('active'));
        targetSlot.classList.add('active');
        if (activeUnitName && targetSlot.dataset.name) activeUnitName.textContent = targetSlot.dataset.name;
        if (activeUnitDesc && targetSlot.dataset.desc) activeUnitDesc.textContent = targetSlot.dataset.desc;
      }
    }
  }

  function triggerUnitSpecialAction() {
    if (currentUnitKey === 'danilchik') {
      audio.hitPunch();
      const labels = ['+152мм КРИТ!', 'ПРОБИТИЕ x100!', 'EVERLAST УДАР!', '100% ХАРИЗМА!'];
      spawnHitPopup(labels[Math.floor(Math.random() * labels.length)], 'text-amber-300');
      viewportFrame.classList.remove('shake-active');
      void viewportFrame.offsetWidth;
      viewportFrame.classList.add('shake-active');
      if (typeof confetti === 'function') {
        confetti({ particleCount: 35, spread: 55, origin: { y: 0.52 }, colors: ['#f59e0b', '#00e5ff', '#ffffff'] });
      }
    } else if (currentUnitKey === 'irochka') {
      audio.radioBeep();
      triggerSu57Flyby();
      viewportFrame.classList.remove('laser-flash');
      void viewportFrame.offsetWidth;
      viewportFrame.classList.add('laser-flash');
      spawnHitPopup('⚡ ЛАЗЕР 5000°C!', 'text-rose-300');
      if (typeof confetti === 'function') {
        confetti({ particleCount: 45, spread: 65, origin: { y: 0.55 }, colors: ['#f43f5e', '#f59e0b', '#ffffff', '#38bdf8'] });
      }
    } else if (currentUnitKey === 't72av') {
      audio.click();
      openTank3DModal();
    } else if (currentUnitKey === 'cake') {
      blowOutAllCandles();
    } else if (currentUnitKey === 'trophy') {
      spinTrophyRoulette();
    }
  }

  unitSwitchBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.click();
      renderHangarUnit(btn.dataset.unit, true);
    });
  });

  if (portraitCardWrap) {
    portraitCardWrap.addEventListener('click', triggerUnitSpecialAction);
  }
  if (unitSpecialBtn) {
    unitSpecialBtn.addEventListener('click', triggerUnitSpecialAction);
  }
  if (stageOpen3dBtn) {
    stageOpen3dBtn.addEventListener('click', () => {
      audio.click();
      openTank3DModal();
    });
  }

  // ==================== INTERACTIVE BIRTHDAY CAKE ====================
  const cakeInteractiveArea = document.getElementById('cake-interactive-area');
  const cakeStatusText = document.getElementById('cake-status-text');
  const relightCakeBtn = document.getElementById('relight-cake-btn');
  let cakeCandles = [true, true, true, true, true];

  function renderBirthdayCake() {
    if (!cakeInteractiveArea) return;
    const litCount = cakeCandles.filter(Boolean).length;

    const candlePositions = [22, 36, 50, 64, 78];
    const candleColors = ['bg-cyan-400', 'bg-amber-400', 'bg-rose-400', 'bg-emerald-400', 'bg-sky-400'];

    cakeInteractiveArea.innerHTML = `
      <div class="relative w-56 h-40 flex flex-col items-center justify-end">
        <!-- Candles Row -->
        <div class="relative w-full h-16">
          ${candlePositions
            .map((leftPct, idx) => {
              const lit = cakeCandles[idx];
              return `
                <button
                  type="button"
                  data-candle-idx="${idx}"
                  aria-label="Свеча ${idx + 1}"
                  style="left: ${leftPct}%;"
                  class="candle-btn absolute bottom-0 -translate-x-1/2 w-6 h-16 flex flex-col items-center justify-end cursor-pointer group focus:outline-none"
                >
                  ${
                    lit
                      ? `<span class="cake-flame absolute top-1 left-1/2 w-3.5 h-5 rounded-full bg-gradient-to-t from-amber-500 via-yellow-300 to-white"></span>`
                      : `<span class="cake-smoke absolute top-1 left-1/2 w-2.5 h-2.5 rounded-full bg-slate-300/60 blur-[1px]"></span>`
                  }
                  <span class="w-0.5 h-2 bg-slate-300"></span>
                  <span class="w-2.5 h-8 rounded-t-sm ${candleColors[idx]} border border-white/30 shadow-sm group-hover:brightness-125"></span>
                </button>
              `;
            })
            .join('')}
        </div>

        <!-- Top Tier -->
        <div class="w-36 h-10 bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 border border-amber-300/60 rounded-t-lg relative shadow-md">
          <div class="absolute inset-x-0 top-0 h-3 bg-gradient-to-r from-rose-400 via-amber-200 to-rose-400 rounded-t-lg opacity-90"></div>
          <div class="absolute inset-0 flex items-center justify-center font-hud text-[10px] font-bold text-amber-100 tracking-widest mt-1">ДР 2026</div>
        </div>

        <!-- Bottom Tier -->
        <div class="w-52 h-12 bg-gradient-to-r from-slate-800 via-navy-800 to-slate-800 border-2 border-amber-400/70 rounded-t-md relative shadow-[0_6px_24px_rgba(245,158,11,0.3)] flex items-center justify-center">
          <div class="absolute inset-x-0 top-0 h-2.5 bg-gradient-to-r from-cyan-400 via-amber-300 to-cyan-400 opacity-85"></div>
          <span class="font-hud text-xs font-bold text-amber-300 tracking-widest mt-1">★ ДАНИЛЬЧИК ★</span>
        </div>

        <!-- Plate -->
        <div class="w-60 h-2.5 bg-gradient-to-r from-slate-600 via-slate-300 to-slate-600 rounded-full shadow-lg"></div>
      </div>
    `;

    cakeInteractiveArea.querySelectorAll('.candle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.candleIdx);
        if (!cakeCandles[idx]) return;
        cakeCandles[idx] = false;
        audio.candleBlow();
        renderBirthdayCake();
        checkCakeComplete();
      });
    });

    if (cakeStatusText) {
      if (litCount > 0) {
        cakeStatusText.textContent = `Нажимай на огоньки свечей, чтобы загадать желание! (Горит: ${litCount} / 5)`;
        cakeStatusText.className = 'font-hud text-xs text-cyan-200 mt-2';
      } else {
        cakeStatusText.textContent = '✨ ЖЕЛАНИЕ ЗАГАДАНО! Пусть 2026 год принесёт абсолютные победы!';
        cakeStatusText.className = 'font-hud text-xs text-amber-300 font-bold mt-2';
      }
    }
  }

  function checkCakeComplete() {
    if (cakeCandles.every((c) => !c)) {
      audio.battleVictory();
      unlockAchievement('cake_wish');
      appendChatMessage('[ТОРТ]', 'text-amber-300', '🎂 Данильчик задул все 5 свечей на Боевом Торте — желание принято к исполнению!');
      if (typeof confetti === 'function') {
        confetti({ particleCount: 90, spread: 85, origin: { y: 0.55 }, colors: ['#fbbf24', '#00e5ff', '#f43f5e', '#ffffff'] });
      }
    }
  }

  function blowOutAllCandles() {
    if (cakeCandles.every((c) => !c)) {
      cakeCandles = [true, true, true, true, true];
      audio.click();
      renderBirthdayCake();
      return;
    }
    cakeCandles = [false, false, false, false, false];
    audio.candleBlow();
    renderBirthdayCake();
    checkCakeComplete();
  }

  if (relightCakeBtn) {
    relightCakeBtn.addEventListener('click', () => {
      audio.click();
      cakeCandles = [true, true, true, true, true];
      renderBirthdayCake();
    });
  }

  renderBirthdayCake();

  // ==================== TROPHY ROULETTE ====================
  const rouletteTrack = document.getElementById('roulette-track');
  const spinTrophyBtn = document.getElementById('spin-trophy-btn');
  const trophyResultBox = document.getElementById('trophy-result-box');
  const trophySpinsCountEl = document.getElementById('trophy-spins-count');
  let trophySpins = 0;
  let isRouletteSpinning = false;
  let rouletteItems = [];

  function populateRouletteTape() {
    if (!rouletteTrack) return;
    rouletteItems = [];
    for (let i = 0; i < 42; i++) {
      rouletteItems.push(TROPHY_PRIZES[i % TROPHY_PRIZES.length]);
    }
    // Shuffle slightly for variety while keeping guaranteed rewards
    for (let i = rouletteItems.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rouletteItems[i], rouletteItems[j]] = [rouletteItems[j], rouletteItems[i]];
    }
    rouletteTrack.style.transform = 'translateX(0px)';
    rouletteTrack.innerHTML = rouletteItems
      .map(
        (p) => `
      <div class="roulette-item ${p.color}">
        <span class="text-2xl">${p.icon}</span>
        <span class="font-hud font-bold text-[11px] leading-tight">${p.name}</span>
      </div>
    `
      )
      .join('');
  }

  function updateEconomyDisplay() {
    if (eaglesCountEl) eaglesCountEl.textContent = eaglesBalance.toLocaleString('ru-RU');
    if (lionsCountEl) lionsCountEl.textContent = `${lionsBalance.toFixed(1)}M`;
  }

  function spinTrophyRoulette() {
    if (isRouletteSpinning || !rouletteTrack) return;
    isRouletteSpinning = true;
    populateRouletteTape();

    const winIndex = 28 + Math.floor(Math.random() * 7);
    const winningPrize = rouletteItems[winIndex];
    const itemStride = 136; // 126px width + 10px gap
    const windowWidth = rouletteTrack.parentElement.clientWidth || 440;
    const jitter = (Math.random() - 0.5) * 44;
    const targetOffset = winIndex * itemStride + 12 + 63 - windowWidth / 2 + jitter;

    if (spinTrophyBtn) {
      spinTrophyBtn.disabled = true;
      spinTrophyBtn.textContent = '🎰 ОТКРЫВАЕМ ТРОФЕЙ...';
    }
    if (trophyResultBox) {
      trophyResultBox.textContent = 'Штаб формирует праздничный контейнер...';
    }

    const startTime = performance.now();
    const duration = 3100;
    let lastTickStep = -1;

    const animate = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Quintic ease-out
      const ease = 1 - Math.pow(1 - t, 4.2);
      const x = targetOffset * ease;
      rouletteTrack.style.transform = `translateX(${-x}px)`;

      const currentStep = Math.floor(x / itemStride);
      if (currentStep !== lastTickStep) {
        lastTickStep = currentStep;
        audio.crateTick();
      }

      if (t < 1) {
        requestAnimationFrame(animate);
      } else {
        isRouletteSpinning = false;
        trophySpins += 1;
        if (trophySpinsCountEl) trophySpinsCountEl.textContent = String(trophySpins);
        if (spinTrophyBtn) {
          spinTrophyBtn.disabled = false;
          spinTrophyBtn.textContent = '🎰 КРУТИТЬ ЕЩЁ РАЗ (БЕСПЛАТНО)';
        }

        eaglesBalance += winningPrize.eagles;
        lionsBalance += winningPrize.lions;
        updateEconomyDisplay();

        audio.crateWin();
        unlockAchievement('lucky_box');
        if (trophyResultBox) {
          trophyResultBox.innerHTML = `<span class="text-emerald-300 font-bold">${winningPrize.icon} ВЫПАЛО: ${winningPrize.name}!</span>&nbsp;— ${winningPrize.desc}`;
        }
        appendChatMessage('[ТРОФЕЙ]', 'text-emerald-400', `${winningPrize.icon} Данильчик выбил трофей: ${winningPrize.name}! ${winningPrize.desc}`);
        if (typeof confetti === 'function') {
          confetti({ particleCount: 70, spread: 75, origin: { y: 0.58 }, colors: ['#fbbf24', '#00e5ff', '#10b981', '#f43f5e'] });
        }
      }
    };

    requestAnimationFrame(animate);
  }

  if (spinTrophyBtn) {
    spinTrophyBtn.addEventListener('click', spinTrophyRoulette);
  }
  populateRouletteTape();

  // ==================== SOUND TOGGLE ====================
  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      audio.muted = !audio.muted;
      if (soundIcon) soundIcon.textContent = audio.muted ? '🔇' : '🔊';
      if (soundLabel) soundLabel.textContent = audio.muted ? 'Звук: ВЫКЛ' : 'Звук: ВКЛ';
      if (!audio.muted) audio.click();
    });
  }

  // Unlock audio on first user interaction anywhere
  document.addEventListener(
    'pointerdown',
    () => {
      if (!audio.muted) audio.ensureContext();
    },
    { once: true }
  );

  // ==================== NAVIGATION TABS ====================
  function switchMainTab(target) {
    audio.tabSwitch();
    navTabs.forEach((t) => {
      const isTarget = t.dataset.tab === target;
      t.classList.toggle('active', isTarget);
      t.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });

    tabPanels.forEach((panel) => {
      const isTarget = panel.id === `tab-${target}`;
      panel.classList.toggle('hidden', !isTarget);
      panel.classList.toggle('active', isTarget);
    });
  }

  navTabs.forEach((tab) => {
    tab.addEventListener('click', () => switchMainTab(tab.dataset.tab));
  });

  // ==================== "MORE" DROPDOWN & MODALS ====================
  const moreMenuBtn = document.getElementById('more-menu-btn');
  const moreMenuDropdown = document.getElementById('more-menu-dropdown');
  const openAchievementsBtn = document.getElementById('open-achievements-btn');
  const achievementsModal = document.getElementById('achievements-modal');
  const closeAchievementsBtn = document.getElementById('close-achievements-btn');
  const openExtrasBtn = document.getElementById('open-extras-btn');
  const extrasModal = document.getElementById('extras-modal');
  const closeExtrasBtn = document.getElementById('close-extras-btn');
  const homeOpenGiftBtn = document.getElementById('home-open-gift-btn');
  const xrayPillState = document.getElementById('xray-pill-state');
  const thermalPillState = document.getElementById('thermal-pill-state');

  if (moreMenuBtn && moreMenuDropdown) {
    moreMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      audio.click();
      const isHidden = moreMenuDropdown.classList.toggle('hidden');
      moreMenuBtn.setAttribute('aria-expanded', isHidden ? 'false' : 'true');
    });

    document.addEventListener('click', (e) => {
      if (!moreMenuDropdown.classList.contains('hidden') && !moreMenuDropdown.contains(e.target) && e.target !== moreMenuBtn) {
        moreMenuDropdown.classList.add('hidden');
        moreMenuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function closeMoreMenu() {
    if (moreMenuDropdown) moreMenuDropdown.classList.add('hidden');
    if (moreMenuBtn) moreMenuBtn.setAttribute('aria-expanded', 'false');
  }

  if (openAchievementsBtn && achievementsModal) {
    openAchievementsBtn.addEventListener('click', () => {
      audio.click();
      closeMoreMenu();
      achievementsModal.classList.remove('hidden');
      achievementsModal.classList.add('flex');
    });
  }
  if (closeAchievementsBtn && achievementsModal) {
    closeAchievementsBtn.addEventListener('click', () => {
      audio.click();
      achievementsModal.classList.add('hidden');
      achievementsModal.classList.remove('flex');
    });
  }
  if (achievementsModal) {
    achievementsModal.addEventListener('click', (e) => {
      if (e.target === achievementsModal) {
        achievementsModal.classList.add('hidden');
        achievementsModal.classList.remove('flex');
      }
    });
  }

  if (openExtrasBtn && extrasModal) {
    openExtrasBtn.addEventListener('click', () => {
      audio.click();
      closeMoreMenu();
      extrasModal.classList.remove('hidden');
      extrasModal.classList.add('flex');
    });
  }
  if (closeExtrasBtn && extrasModal) {
    closeExtrasBtn.addEventListener('click', () => {
      audio.click();
      extrasModal.classList.add('hidden');
      extrasModal.classList.remove('flex');
    });
  }
  if (extrasModal) {
    extrasModal.addEventListener('click', (e) => {
      if (e.target === extrasModal) {
        extrasModal.classList.add('hidden');
        extrasModal.classList.remove('flex');
      }
    });
  }

  if (homeOpenGiftBtn) {
    homeOpenGiftBtn.addEventListener('click', () => {
      switchMainTab('gift');
    });
  }

  // ==================== X-RAY & THERMAL VISION TOGGLES ====================
  let xrayActive = false;
  let thermalActive = false;

  function syncVisionUI() {
    if (viewportFrame) {
      viewportFrame.classList.toggle('xray-active', xrayActive);
      viewportFrame.classList.toggle('thermal-active', thermalActive);
    }

    if (xrayPillState) {
      xrayPillState.textContent = xrayActive ? 'вкл' : 'выкл';
      xrayPillState.className = xrayActive ? 'text-[10px] text-cyan-300 font-semibold' : 'text-[10px] text-slate-400';
    }
    if (thermalPillState) {
      thermalPillState.textContent = thermalActive ? 'вкл' : 'выкл';
      thermalPillState.className = thermalActive ? 'text-[10px] text-amber-300 font-semibold' : 'text-[10px] text-slate-400';
    }

    if (xrayStatusBadge) {
      if (xrayActive) {
        xrayStatusBadge.classList.remove('hidden');
        xrayStatusBadge.textContent = '🔍 Рентген';
        xrayStatusBadge.className = 'px-2.5 py-1 rounded-full text-[11px] font-medium bg-cyan-500/20 border border-cyan-400/50 text-cyan-200';
      } else if (thermalActive) {
        xrayStatusBadge.classList.remove('hidden');
        xrayStatusBadge.textContent = '🎯 Тепловизор';
        xrayStatusBadge.className = 'px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-500/20 border border-amber-400/50 text-amber-200';
      } else {
        xrayStatusBadge.classList.add('hidden');
      }
    }
  }

  if (xrayBtn) {
    xrayBtn.addEventListener('click', () => {
      xrayActive = !xrayActive;
      if (xrayActive) thermalActive = false;
      audio.xrayToggle(xrayActive);
      syncVisionUI();
      closeMoreMenu();
      if (xrayActive) {
        switchMainTab('home');
        unlockAchievement('xray_analyst');
      }
    });
  }

  if (thermalBtn) {
    thermalBtn.addEventListener('click', () => {
      thermalActive = !thermalActive;
      if (thermalActive) xrayActive = false;
      audio.xrayToggle(thermalActive);
      syncVisionUI();
      closeMoreMenu();
      if (thermalActive) {
        switchMainTab('home');
        unlockAchievement('xray_analyst');
      }
    });
  }

  // ==================== CHAT, CUSTOM INPUT & RADIO ====================
  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function appendChatMessage(tag, colorClass, text) {
    const row = document.createElement('div');
    row.className = 'chat-msg-in bg-navy-900/80 border-l-2 border-cyan-400/65 px-2.5 py-1.5 rounded-r leading-snug';
    const time = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    row.innerHTML = `
      <span class="text-[10px] font-hud text-slate-500 mr-1">[${time}]</span>
      <span class="font-hud font-bold ${colorClass}">${escapeHtml(tag)}</span>
      <span class="text-slate-200 ml-1">${escapeHtml(text)}</span>
    `;
    chatLogEl.appendChild(row);
    while (chatLogEl.children.length > 48) {
      chatLogEl.removeChild(chatLogEl.firstChild);
    }
    chatLogEl.scrollTop = chatLogEl.scrollHeight;
  }

  INITIAL_CHAT.forEach((msg) => appendChatMessage(msg.tag, msg.color, msg.text));

  let feedIdx = 0;
  setInterval(() => {
    const item = AUTO_FEED[feedIdx % AUTO_FEED.length];
    appendChatMessage(item.tag, item.color, item.text);
    feedIdx++;
  }, 9500);

  if (chatSendForm && chatCustomInput) {
    chatSendForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = chatCustomInput.value.trim();
      if (!val) return;
      audio.radioBeep();
      appendChatMessage('[ПОЗДРАВЛЕНИЕ]', 'text-amber-300', val);
      chatCustomInput.value = '';
    });
  }

  // ==================== WISHES FEED & TOAST GENERATOR ====================
  const wishesFeed = document.getElementById('wishes-feed');
  const wishAddForm = document.getElementById('wish-add-form');
  const wishAuthorInput = document.getElementById('wish-author-input');
  const wishTextInput = document.getElementById('wish-text-input');

  function appendWishCard(author, text, accentClass = 'border-amber-400/35') {
    if (!wishesFeed) return;
    const card = document.createElement('div');
    card.className = `p-3.5 rounded-2xl bg-white/[0.04] border ${accentClass} space-y-1`;
    card.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-semibold text-amber-300">${escapeHtml(author)}</span>
        <span class="text-[10px] text-slate-500">${new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
      <p class="text-xs sm:text-sm text-slate-200 leading-relaxed">${escapeHtml(text)}</p>
    `;
    wishesFeed.prepend(card);
  }

  if (wishesFeed) {
    appendWishCard('Друзья', 'Данильчик, с Днём Рождения! Пусть этот год принесёт мощные победы, здоровье и море крутых эмоций!', 'border-sky-400/30');
    appendWishCard('Ирочка ⚡', 'С Днём Рождения, Данильчик! Всегда рядом, прикрываю с неба и желаю покорить все вершины в 2026!', 'border-rose-400/35');
  }

  if (wishAddForm && wishTextInput) {
    wishAddForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const author = (wishAuthorInput && wishAuthorInput.value.trim()) || 'Гость';
      const text = wishTextInput.value.trim();
      if (!text) return;
      audio.click();
      appendWishCard(author, text);
      appendChatMessage(`[${author}]`, 'text-amber-300', text);
      wishTextInput.value = '';
    });
  }

  if (toastGenBtn) {
    toastGenBtn.addEventListener('click', () => {
      audio.radioBeep();
      const toast = TOAST_PRESETS[toastCursor % TOAST_PRESETS.length];
      toastCursor++;
      appendWishCard('🥂 Праздничный тост', toast, 'border-amber-400/40');
      appendChatMessage('[ТОСТ]', 'text-amber-300', `🥂 ${toast}`);
    });
  }

  radioBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.radioBeep();
      appendChatMessage('[РАДИО]', 'text-amber-300', `${btn.dataset.radio} — ${btn.dataset.msg}`);
    });
  });

  if (radioIrochkaBtn) {
    radioIrochkaBtn.addEventListener('click', () => {
      triggerSu57Flyby();
      viewportFrame.classList.remove('laser-flash');
      void viewportFrame.offsetWidth;
      viewportFrame.classList.add('laser-flash');
      if (typeof confetti === 'function') {
        confetti({
          particleCount: 55,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#f43f5e', '#f59e0b', '#ffffff', '#38bdf8'],
        });
      }
    });
  }

  // ==================== MODIFICATIONS TAB (INTERACTIVE TECH TREE) ====================
  const modsGrid = document.getElementById('mods-grid');
  const modDetailPanel = document.getElementById('mod-detail-panel');
  const modsActiveCounter = document.getElementById('mods-active-counter');
  let selectedModId = MODIFICATIONS[0].id;

  function updateModsCounter() {
    const activeCount = MODIFICATIONS.filter((m) => m.installed).length;
    if (modsActiveCounter) {
      modsActiveCounter.textContent = `АКТИВНО: ${activeCount} / ${MODIFICATIONS.length}`;
    }
  }

  function renderModDetail(mod) {
    modDetailPanel.innerHTML = `
      <div>
        <div class="flex items-center justify-between gap-2 mb-3">
          <span class="px-2 py-0.5 bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-hud text-[11px] font-bold">${mod.tier}</span>
          <span class="px-2 py-0.5 font-hud text-[10px] font-bold ${
            mod.installed
              ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
              : 'bg-slate-800 border border-slate-600 text-slate-400'
          }">${mod.installed ? 'УСТАНОВЛЕНО ✓' : 'В РЕЗЕРВЕ'}</span>
        </div>
        <div class="text-4xl mb-2">${mod.icon}</div>
        <h3 class="font-hud font-bold text-lg text-white">${mod.name}</h3>
        <div class="font-hud text-xs text-amber-400 font-semibold mt-1">${mod.bonus}</div>
        <p class="text-xs text-slate-300 leading-relaxed mt-3">${mod.desc}</p>
        <div class="mt-4 bg-navy-900/90 border border-cyan-500/25 p-2.5 rounded">
          <div class="text-[10px] font-hud text-slate-400 uppercase">Тактический прирост</div>
          <div class="text-sm font-hud font-bold text-cyan-300 mt-0.5">${mod.statBoost}</div>
        </div>
      </div>
      <div class="pt-3 border-t border-cyan-500/20 space-y-2.5">
        <button
          id="toggle-mod-install-btn"
          type="button"
          class="hud-btn cut-corner-xs w-full py-2 font-hud text-xs font-bold tracking-wider cursor-pointer transition ${
            mod.installed
              ? 'bg-slate-800 hover:bg-slate-700 border border-slate-500/60 text-slate-200'
              : 'bg-gradient-to-r from-amber-500 to-yellow-400 text-navy-950'
          }"
        >
          ${mod.installed ? 'СНЯТЬ В РЕЗЕРВ' : 'УСТАНОВИТЬ МОДУЛЬ ★'}
        </button>
        <div class="flex items-center justify-between text-[11px] font-hud text-slate-400">
          <span>СОСТОЯНИЕ: 100%</span>
          <span class="${mod.installed ? 'text-emerald-400' : 'text-amber-300'} font-bold">${mod.installed ? 'АКТИВНО В БОЮ' : 'ОЖИДАЕТ УСТАНОВКИ'}</span>
        </div>
      </div>
    `;

    const toggleBtn = document.getElementById('toggle-mod-install-btn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        audio.click();
        mod.installed = !mod.installed;
        updateModsCounter();
        renderModsGrid();
        renderModDetail(mod);
      });
    }
  }

  function renderModsGrid() {
    modsGrid.innerHTML = '';
    const groups = [
      { label: 'ТИР I–II • БАЗА И УДАР', items: MODIFICATIONS.slice(0, 4) },
      { label: 'ТИР III–IV • ЭЛИТА И ПРОТОТИПЫ', items: MODIFICATIONS.slice(4) },
    ];

    groups.forEach((g) => {
      const section = document.createElement('div');
      section.className = 'space-y-2';
      section.innerHTML = `<div class="font-hud text-[11px] font-bold tracking-widest text-cyan-300/90 uppercase">${g.label}</div>`;

      const rowGrid = document.createElement('div');
      rowGrid.className = 'grid grid-cols-1 sm:grid-cols-2 gap-3';

      g.items.forEach((mod) => {
        const isSelected = mod.id === selectedModId;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `text-left p-3.5 rounded border transition cursor-pointer ${
          isSelected
            ? 'bg-cyan-500/15 border-amber-400 shadow-[0_0_18px_rgba(245,158,11,0.2)]'
            : 'bg-navy-950/75 border-cyan-500/25 hover:border-cyan-400/60'
        } ${!mod.installed ? 'opacity-65' : ''}`;
        card.innerHTML = `
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="font-hud text-[10px] text-cyan-300 font-bold truncate">${mod.tier}</span>
            <span class="font-hud text-[9px] shrink-0 px-1.5 py-0.5 rounded-sm ${
              mod.installed
                ? 'text-emerald-300 bg-emerald-500/15 border border-emerald-400/35'
                : 'text-slate-400 bg-slate-800 border border-slate-600/40'
            }">${mod.installed ? 'УСТАНОВЛЕНО' : 'РЕЗЕРВ'}</span>
          </div>
          <div class="flex items-center gap-2.5">
            <span class="text-2xl">${mod.icon}</span>
            <div class="min-w-0">
              <div class="font-hud font-bold text-sm text-white truncate">${mod.name}</div>
              <div class="font-hud text-[11px] text-amber-400 truncate">${mod.bonus}</div>
            </div>
          </div>
        `;
        card.addEventListener('click', () => {
          audio.click();
          selectedModId = mod.id;
          renderModsGrid();
          renderModDetail(mod);
        });
        rowGrid.appendChild(card);
      });

      section.appendChild(rowGrid);
      modsGrid.appendChild(section);
    });
  }

  updateModsCounter();
  if (modsGrid && modDetailPanel) {
    renderModsGrid();
    renderModDetail(MODIFICATIONS[0]);
  }

  // ==================== CREW SKILLS TAB ====================
  const crewSkillsList = document.getElementById('crew-skills-list');
  const crewEscortBtn = document.getElementById('crew-escort-btn');

  if (crewEscortBtn) {
    crewEscortBtn.addEventListener('click', () => {
      audio.radioBeep();
      switchMainTab('home');
      renderHangarUnit('irochka', true);
      triggerSu57Flyby();
      appendChatMessage('[ИРОЧКА]', 'text-rose-400', '✈️ Звено 4 × Су-57 вышло на прикрытие Данильчика! Лазер заряжен!');
      if (typeof confetti === 'function') {
        confetti({ particleCount: 60, spread: 75, origin: { y: 0.55 }, colors: ['#f43f5e', '#fbbf24', '#38bdf8'] });
      }
    });
  }

  if (crewSkillsList) CREW_SKILLS.forEach((skill) => {
    const el = document.createElement('div');
    el.className = 'bg-navy-950/85 border border-cyan-500/25 p-3.5 rounded flex flex-col justify-between gap-2';
    el.innerHTML = `
      <div>
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="px-1.5 py-0.5 bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 font-hud text-[9px] font-bold">${skill.role}</span>
          <span class="font-hud font-bold text-xs text-amber-400">${skill.level}</span>
        </div>
        <div class="font-hud font-bold text-sm text-white mb-1.5">${skill.name}</div>
        <div class="stat-bar mb-2">
          <div class="stat-fill bg-gradient-to-r from-cyan-400 to-amber-400" style="width: ${skill.pct}%;"></div>
        </div>
      </div>
      <div class="flex items-center justify-between gap-2 text-[11px] text-slate-300">
        <span>${skill.note}</span>
        <button type="button" class="crew-demo-btn shrink-0 px-2 py-0.5 bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/50 text-amber-300 font-hud text-[10px] font-bold rounded-sm cursor-pointer transition">
          ТЕСТ ★
        </button>
      </div>
    `;
    const demoBtn = el.querySelector('.crew-demo-btn');
    if (demoBtn) {
      demoBtn.addEventListener('click', () => {
        audio.click();
        appendChatMessage(`[${skill.role}]`, 'text-cyan-300', skill.demo);
        demoBtn.textContent = 'ГОТОВО ✓';
        setTimeout(() => {
          demoBtn.textContent = 'ТЕСТ ★';
        }, 1200);
      });
    }
    crewSkillsList.appendChild(el);
  });

  // ==================== ACHIEVEMENTS / MEDALS TAB ====================
  const medalsGrid = document.getElementById('medals-grid');
  if (medalsGrid) MEDALS.forEach((medal) => {
    const card = document.createElement('div');
    card.className = 'medal-card bg-navy-950/85 border border-amber-500/35 p-4 rounded flex flex-col items-center text-center gap-2 shadow-[0_0_20px_rgba(245,158,11,0.12)]';
    card.innerHTML = `
      <div class="w-full h-2 rounded-full bg-gradient-to-r ${medal.ribbon} opacity-90"></div>
      <div class="w-14 h-14 rounded-full bg-amber-500/15 border border-amber-400/60 flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(245,158,11,0.28)] mt-1">
        ${medal.icon}
      </div>
      <h3 class="font-hud font-bold text-sm sm:text-base text-amber-300">${medal.title}</h3>
      <p class="text-xs text-slate-300 leading-relaxed">${medal.desc}</p>
      <div class="mt-auto pt-2 flex items-center gap-2">
        <span class="px-2 py-0.5 bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 font-hud text-[10px] font-bold">ПОЛУЧЕНО</span>
        <span class="px-2 py-0.5 bg-amber-500/10 border border-amber-400/30 text-amber-300 font-hud text-[10px]">${medal.date}</span>
      </div>
    `;
    medalsGrid.appendChild(card);
  });

  // ==================== CREW SLOTS ====================
  crewSlots.forEach((slot) => {
    slot.addEventListener('click', () => {
      audio.click();
      crewSlots.forEach((s) => s.classList.remove('active'));
      slot.classList.add('active');
      if (activeUnitName && slot.dataset.name) activeUnitName.textContent = slot.dataset.name;
      if (activeUnitDesc && slot.dataset.desc) activeUnitDesc.textContent = slot.dataset.desc;
      if (slot.dataset.unit) {
        switchMainTab('home');
        renderHangarUnit(slot.dataset.unit, false);
      }
    });
  });

  // ==================== BATTLE / VICTORY CONFETTI ====================
  function launchCelebrationConfetti() {
    if (typeof confetti !== 'function') return;

    const colors = ['#00e5ff', '#f59e0b', '#fbbf24', '#38bdf8', '#f43f5e', '#ffffff'];
    confetti({ particleCount: 95, spread: 80, origin: { y: 0.65 }, colors });

    setTimeout(() => {
      confetti({ particleCount: 70, angle: 60, spread: 60, origin: { x: 0.05, y: 0.7 }, colors });
      confetti({ particleCount: 70, angle: 120, spread: 60, origin: { x: 0.95, y: 0.7 }, colors });
    }, 240);

    setTimeout(() => {
      confetti({ particleCount: 110, spread: 110, startVelocity: 45, origin: { y: 0.45 }, colors });
    }, 520);
  }

  toBattleBtn.addEventListener('click', () => {
    audio.battleVictory();
    appShell.classList.remove('shake-active');
    void appShell.offsetWidth;
    appShell.classList.add('shake-active');

    launchCelebrationConfetti();
    victoryModal.classList.remove('hidden');
    victoryModal.classList.add('flex');
    appendChatMessage('[ПОБЕДА]', 'text-amber-400', 'Данильчик вступил в праздничный бой — МИССИЯ ВЫПОЛНЕНА!');
    unlockAchievement('battle_victory');
  });

  moreConfettiBtn.addEventListener('click', () => {
    audio.click();
    launchCelebrationConfetti();
  });

  function closeVictoryModal() {
    victoryModal.classList.add('hidden');
    victoryModal.classList.remove('flex');
  }

  closeVictoryBtn.addEventListener('click', () => {
    audio.click();
    closeVictoryModal();
  });

  victoryModal.addEventListener('click', (e) => {
    if (e.target === victoryModal) {
      audio.click();
      closeVictoryModal();
    }
  });

  // Subtle live FPS telemetry
  setInterval(() => {
    const fps = 142 + Math.floor(Math.random() * 5);
    fpsCounter.textContent = String(fps);
  }, 1800);

  // ==================== BIRTHDAY BALLOONS & GIFTS ====================
  const launchPartyBtn = document.getElementById('launch-party-btn');
  const risingBalloonsContainer = document.getElementById('rising-balloons-container');
  const openGiftsBtn = document.getElementById('open-gifts-btn');
  const giftsModal = document.getElementById('gifts-modal');
  const closeGiftsBtn = document.getElementById('close-gifts-btn');
  const giftsGrid = document.getElementById('gifts-grid');
  const giftsLeftCount = document.getElementById('gifts-left-count');
  const prominentGiftBanner = document.getElementById('prominent-gift-banner');
  const prominentGiftBtn = document.getElementById('prominent-gift-btn');
  const giftSealedView = document.getElementById('gift-sealed-view');
  const giftOpenedView = document.getElementById('gift-opened-view');

  const BALLOON_PALETTES = [
    { light: '#fef08a', main: '#f59e0b', dark: '#92400e', tip: '#d97706' },
    { light: '#bae6fd', main: '#00e5ff', dark: '#0369a1', tip: '#0284c7' },
    { light: '#fecdd3', main: '#f43f5e', dark: '#881337', tip: '#e11d48' },
    { light: '#a7f3d0', main: '#10b981', dark: '#065f46', tip: '#059669' },
    { light: '#ddd6fe', main: '#a855f7', dark: '#581c87', tip: '#9333ea' },
  ];

  function launchRisingBalloons(count = 14) {
    if (!risingBalloonsContainer) return;
    for (let i = 0; i < count; i++) {
      const pal = BALLOON_PALETTES[i % BALLOON_PALETTES.length];
      const gradId = `riseGrad_${Date.now()}_${i}`;
      const el = document.createElement('div');
      el.className = 'rising-balloon';
      el.style.left = `${4 + Math.random() * 90}%`;
      el.style.animationDelay = `${(Math.random() * 0.9).toFixed(2)}s`;
      el.style.animationDuration = `${(3.8 + Math.random() * 1.8).toFixed(2)}s`;
      const scale = 0.8 + Math.random() * 0.45;
      el.innerHTML = `
        <svg style="width:${Math.round(52 * scale)}px;height:${Math.round(78 * scale)}px;" viewBox="0 0 64 96" fill="none">
          <defs>
            <radialGradient id="${gradId}" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stop-color="${pal.light}"/>
              <stop offset="48%" stop-color="${pal.main}"/>
              <stop offset="100%" stop-color="${pal.dark}"/>
            </radialGradient>
          </defs>
          <path d="M32 62 C29 74, 35 82, 31 95" stroke="rgba(255,255,255,0.45)" stroke-width="1.5" fill="none"/>
          <ellipse cx="32" cy="31" rx="22" ry="27" fill="url(#${gradId})"/>
          <polygon points="29,57 35,57 32,62" fill="${pal.tip}"/>
          <ellipse cx="23" cy="21" rx="5" ry="9" transform="rotate(-20 23 21)" fill="rgba(255,255,255,0.45)"/>
        </svg>
      `;
      risingBalloonsContainer.appendChild(el);
      setTimeout(() => el.remove(), 6200);
    }
  }

  const partyModeBtn = document.getElementById('party-mode-btn');
  if (launchPartyBtn || partyModeBtn) {
    [launchPartyBtn, partyModeBtn].filter(Boolean).forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.battleVictory();
        launchRisingBalloons(16);
        launchCelebrationConfetti();
        closeMoreMenu();
        appendChatMessage('[ПРАЗДНИК]', 'text-amber-300', '🎈 В небо запущены праздничные шары и салют в честь Данильчика!');
      });
    });
  }

  const BIRTHDAY_GIFTS = [
    {
      id: 't72av',
      from: 'ГЛАВНЫЙ ПОДАРОК НА ДР',
      title: 'Секретный Контейнер • 3D',
      rewardName: 'T-72AV (TURMS-T)',
      rewardDesc:
        'Премиум ОБТ с динамической защитой «Контакт-1», 125-мм пушкой 2А46М-1 и сирийским камуфляжем. Крути, включай тепловизор и стреляй салютом прямо в 3D-ангаре!',
      borderClass: 'border-amber-400/75',
      opened: false,
    },
  ];

  function updateGiftsCounter() {
    if (giftsLeftCount) {
      const left = BIRTHDAY_GIFTS.filter((g) => !g.opened).length;
      giftsLeftCount.textContent = String(left);
    }
    if (BIRTHDAY_GIFTS[0].opened) {
      if (giftSealedView) giftSealedView.classList.add('hidden');
      if (giftOpenedView) giftOpenedView.classList.remove('hidden');
    }
  }

  function unsealGiftBox() {
    if (!BIRTHDAY_GIFTS[0].opened) {
      BIRTHDAY_GIFTS[0].opened = true;
      audio.battleVictory();
      launchRisingBalloons(14);
      if (typeof confetti === 'function') {
        confetti({
          particleCount: 110,
          spread: 85,
          origin: { y: 0.55 },
          colors: ['#f59e0b', '#00e5ff', '#f43f5e', '#fef08a'],
        });
      }
      appendChatMessage('[ПОДАРОК]', 'text-amber-300', '🎁 Данильчик распаковал главный подарок: T-72AV (TURMS-T) 3D!');
    } else {
      audio.click();
    }
    updateGiftsCounter();
  }

  if (prominentGiftBtn) {
    prominentGiftBtn.addEventListener('click', unsealGiftBox);
  }

  function renderGiftsGrid() {
    if (!giftsGrid) return;
    giftsGrid.innerHTML = '';
    BIRTHDAY_GIFTS.forEach((gift) => {
      const card = document.createElement('div');
      card.className = `gift-box-card text-center p-5 rounded border bg-navy-950/85 flex flex-col items-center justify-between gap-3 ${gift.borderClass} ${
        gift.opened ? 'gift-opened' : 'cursor-pointer'
      }`;

      if (!gift.opened) {
        card.innerHTML = `
          <span class="px-2.5 py-0.5 bg-amber-500/20 border border-amber-400/50 text-amber-300 font-hud text-[10px] font-bold tracking-widest">${gift.from}</span>
          <div class="gift-wobble my-2 text-6xl drop-shadow-[0_0_18px_rgba(251,191,36,0.75)]">🎁</div>
          <div>
            <div class="font-hud font-bold text-base text-white">${gift.title}</div>
            <div class="font-hud text-xs text-cyan-300 mt-1.5">НАЖМИ, ЧТОБЫ РАСПАКОВАТЬ ▸</div>
          </div>
        `;
        card.addEventListener('click', () => {
          gift.opened = true;
          audio.battleVictory();
          if (typeof confetti === 'function') {
            confetti({
              particleCount: 90,
              spread: 80,
              origin: { y: 0.55 },
              colors: ['#f59e0b', '#00e5ff', '#f43f5e', '#fef08a'],
            });
          }
          updateGiftsCounter();
          renderGiftsGrid();
          appendChatMessage('[ПОДАРОК]', 'text-amber-300', '🎁 Данильчик распаковал главный подарок: T-72AV (TURMS-T) 3D!');
        });
      } else {
        card.innerHTML = `
          <span class="px-2.5 py-0.5 bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-hud text-[10px] font-bold tracking-widest">РАСПАКОВАНО ✓</span>
          <div class="my-1 px-3 py-1 bg-amber-500/15 border border-amber-400/45 text-amber-300 font-hud font-bold text-xs tracking-wider">
            ПРЕМИУМ ОБТ • БР 10.3
          </div>
          <div>
            <div class="font-hud font-bold text-lg text-amber-300 tracking-wide">${gift.rewardName}</div>
            <p class="text-xs text-slate-300 leading-relaxed mt-1.5 max-w-md mx-auto">${gift.rewardDesc}</p>
          </div>
          <button
            type="button"
            data-inspect-tank="1"
            class="hud-btn cut-corner-xs mt-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-navy-950 font-hud font-bold text-xs tracking-wider shadow-[0_0_20px_rgba(245,158,11,0.45)] transition cursor-pointer"
          >
            ОСМОТРЕТЬ 3D-МОДЕЛЬ В АНГАРЕ ▸
          </button>
        `;
        const inspectBtn = card.querySelector('[data-inspect-tank]');
        if (inspectBtn) {
          inspectBtn.addEventListener('click', () => {
            audio.click();
            closeGiftsModal();
            openTank3DModal();
          });
        }
      }
      giftsGrid.appendChild(card);
    });
  }

  function closeGiftsModal() {
    if (!giftsModal) return;
    giftsModal.classList.add('hidden');
    giftsModal.classList.remove('flex');
  }

  function openGiftFlow() {
    audio.click();
    if (BIRTHDAY_GIFTS[0].opened) {
      openTank3DModal();
      return;
    }
    if (giftsModal) {
      renderGiftsGrid();
      giftsModal.classList.remove('hidden');
      giftsModal.classList.add('flex');
    }
  }

  if (openGiftsBtn) openGiftsBtn.addEventListener('click', openGiftFlow);
  if (prominentGiftBanner) prominentGiftBanner.addEventListener('click', openGiftFlow);

  if (closeGiftsBtn && giftsModal) {
    closeGiftsBtn.addEventListener('click', () => {
      audio.click();
      closeGiftsModal();
    });
    giftsModal.addEventListener('click', (e) => {
      if (e.target === giftsModal) {
        audio.click();
        closeGiftsModal();
      }
    });
  }

  // ==================== 3D TANK INSPECTOR (T-72AV TURMS-T) ====================
  const tank3dModal = document.getElementById('tank-3d-modal');
  const closeTank3dBtn = document.getElementById('close-tank-3d-btn');
  const tank3dStage = document.getElementById('tank-3d-stage');
  const tank3dCanvas = document.getElementById('tank-3d-canvas');
  const tank3dLoader = document.getElementById('tank-3d-loader');
  const tank3dLoaderSub = document.getElementById('tank-3d-loader-sub');
  const tankAutoRotateBtn = document.getElementById('tank-autorotate-btn');
  const tankResetCamBtn = document.getElementById('tank-reset-cam-btn');
  const tankFireBtn = document.getElementById('tank-fire-btn');
  const tankCamBtns = document.querySelectorAll('.tank-cam-btn');
  const tankRenderBtns = document.querySelectorAll('.tank-render-btn');
  const tank3dModeTag = document.getElementById('tank-3d-mode-tag');

  let tankScene = null;
  let tankCamera = null;
  let tankRenderer = null;
  let tankControls = null;
  let tankRootGroup = null;
  let tankAnimFrameId = null;
  let tankInitialized = false;
  let tankLoadingPromise = null;
  let tankAutoRotate = false;
  let tankRenderMode = 'camo';
  let tankBaseCenterY = 1.0;
  let tankMuzzleX = 0;
  let tankMuzzleZ = 3.1;
  let tankMuzzleY = 1.48;
  let tankAnimatedBulbs = [];
  let tankSparkles = null;
  let tankSparkleBaseY = null;
  let tankRecoilZ = 0;
  let tankMuzzleEffects = [];
  let tankCamTransition = null;
  let tankHangarLights = null;

  function loadBundleScript() {
    if (window.T72AV_BUNDLE) return Promise.resolve(window.T72AV_BUNDLE);
    if (tankLoadingPromise) return tankLoadingPromise;
    tankLoadingPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = './models/t72av/t72av_bundle.js';
      s.onload = () => {
        if (window.T72AV_BUNDLE) resolve(window.T72AV_BUNDLE);
        else reject(new Error('T72AV_BUNDLE not found after script load'));
      };
      s.onerror = () => reject(new Error('Failed to load t72av_bundle.js'));
      document.head.appendChild(s);
    });
    return tankLoadingPromise;
  }

  function applyTankCameraPreset(preset, instant = false) {
    if (!tankCamera || !tankControls) return;
    const target = new THREE.Vector3(0, tankBaseCenterY, 0);
    const presets = {
      hero: new THREE.Vector3(5.6, 2.7, 6.2),
      front: new THREE.Vector3(0, 1.9, 7.6),
      side: new THREE.Vector3(7.8, 2.0, 0.2),
      rear: new THREE.Vector3(0.4, 2.2, -7.6),
      top: new THREE.Vector3(0.1, 8.6, 2.0),
      turret: new THREE.Vector3(2.8, 2.7, 3.1),
    };
    const endPos = presets[preset] || presets.hero;

    if (instant) {
      tankCamTransition = null;
      tankCamera.position.copy(endPos);
      tankControls.target.copy(target);
      tankControls.update();
    } else {
      tankCamTransition = {
        startPos: tankCamera.position.clone(),
        endPos: endPos.clone(),
        startTarget: tankControls.target.clone(),
        endTarget: target.clone(),
        startTime: performance.now(),
        duration: 550,
      };
    }

    tankCamBtns.forEach((btn) => {
      const active = btn.dataset.cam === preset;
      btn.classList.toggle('bg-cyan-500/25', active);
      btn.classList.toggle('border-cyan-400/70', active);
      btn.classList.toggle('text-cyan-200', active);
      btn.classList.toggle('bg-navy-900/80', !active);
      btn.classList.toggle('border-cyan-500/35', !active);
      btn.classList.toggle('text-slate-200', !active);
    });
  }

  function setTankRenderMode(mode) {
    tankRenderMode = mode;
    const modeNames = { camo: 'КАМУФЛЯЖ', wire: 'ЧЕРТЁЖ', thermal: 'ТЕПЛОВИЗОР' };
    if (tank3dModeTag) tank3dModeTag.textContent = modeNames[mode] || 'КАМУФЛЯЖ';

    tankRenderBtns.forEach((btn) => {
      const active = btn.dataset.renderMode === mode;
      btn.classList.toggle('bg-cyan-500/25', active);
      btn.classList.toggle('text-cyan-200', active);
      btn.classList.toggle('text-slate-300', !active);
    });

    if (tankScene && tankScene.fog) {
      tankScene.fog.color.setHex(mode === 'thermal' ? 0x050b16 : 0x16111d);
      tankScene.fog.density = mode === 'thermal' ? 0.045 : 0.022;
    }

    if (tankHangarLights) {
      const isThermal = mode === 'thermal';
      tankHangarLights.hemi.intensity = isThermal ? 0.12 : 0.6;
      tankHangarLights.ambient.intensity = isThermal ? 0.08 : 0.34;
      tankHangarLights.key.intensity = isThermal ? 0.14 : 0.94;
      tankHangarLights.rim.intensity = isThermal ? 0.18 : 0.36;
      tankHangarLights.lamps.forEach((l) => {
        l.pl.intensity = isThermal ? 0.08 : l.baseIntensity;
      });
    }

    if (!tankRootGroup) return;
    tankRootGroup.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => {
        if (!m || !m.userData || !m.userData.orig) return;
        const orig = m.userData.orig;
        m.wireframe = mode === 'wire';

        if (mode === 'thermal') {
          m.map = null;
          m.color.setHex(0xfef9c3);
          if (m.emissive) m.emissive.setHex(0x67e8f9);
        } else if (mode === 'wire') {
          m.map = null;
          m.color.setHex(0x00e5ff);
          if (m.emissive) m.emissive.setHex(0x0891b2);
        } else {
          m.map = orig.map;
          m.color.copy(orig.color);
          if (m.emissive && orig.emissive) m.emissive.copy(orig.emissive);
        }
        m.needsUpdate = true;
      });
    });
  }

  function fireTankCannon() {
    if (!tankInitialized || !tankScene || !tankRootGroup) return;

    audio.cannonFire();
    unlockAchievement('cannon_salute');
    tankRecoilZ = -0.24;

    if (tank3dStage) {
      tank3dStage.classList.remove('shake-active');
      void tank3dStage.offsetWidth;
      tank3dStage.classList.add('shake-active');
    }

    // 3D Muzzle Flash Sphere + Shockwave Ring + Forward Sparks
    const flashGeo = new THREE.SphereGeometry(0.52, 16, 16);
    const flashMat = new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.98 });
    const flashMesh = new THREE.Mesh(flashGeo, flashMat);
    flashMesh.position.set(tankMuzzleX, tankMuzzleY, tankMuzzleZ);
    tankScene.add(flashMesh);

    const ringGeo = new THREE.RingGeometry(0.24, 0.45, 24);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xff8c00, side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.set(tankMuzzleX, tankMuzzleY, tankMuzzleZ + 0.1);
    tankScene.add(ringMesh);

    const blastLight = new THREE.PointLight(0xffb703, 4.2, 16);
    blastLight.position.set(tankMuzzleX, tankMuzzleY, tankMuzzleZ + 0.45);
    tankScene.add(blastLight);

    const sparks = [];
    for (let i = 0; i < 30; i++) {
      const sp = new THREE.Mesh(
        new THREE.BoxGeometry(0.065, 0.065, 0.2),
        new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0x00e5ff : 0xfbbf24, transparent: true, opacity: 1 })
      );
      sp.position.set(tankMuzzleX, tankMuzzleY, tankMuzzleZ);
      const vx = (Math.random() - 0.5) * 0.16;
      const vy = (Math.random() - 0.3) * 0.12;
      const vz = 0.24 + Math.random() * 0.28;
      tankScene.add(sp);
      sparks.push({ mesh: sp, vx, vy, vz });
    }

    tankMuzzleEffects.push({
      start: performance.now(),
      duration: 780,
      flashMesh,
      ringMesh,
      blastLight,
      sparks,
    });

    appendChatMessage('[125-ММ ЗАЛП]', 'text-amber-300', '🔥 T-72AV (TURMS-T) дал праздничный залп в честь Дня Рождения Данильчика!');
    if (typeof confetti === 'function') {
      confetti({ particleCount: 55, spread: 70, origin: { y: 0.5 }, colors: ['#fbbf24', '#f97316', '#00e5ff', '#ffffff'] });
    }
  }

  function resizeTank3D() {
    if (!tankRenderer || !tankCamera || !tank3dStage) return;
    const w = tank3dStage.clientWidth;
    const h = tank3dStage.clientHeight;
    if (w === 0 || h === 0) return;
    tankCamera.aspect = w / h;
    tankCamera.updateProjectionMatrix();
    tankRenderer.setSize(w, h, false);
  }

  function startTankRenderLoop() {
    if (tankAnimFrameId) return;
    const render = () => {
      tankAnimFrameId = requestAnimationFrame(render);
      const now = performance.now();
      const t = now * 0.001;

      if (tankAnimatedBulbs.length > 0) {
        for (let i = 0; i < tankAnimatedBulbs.length; i++) {
          const b = tankAnimatedBulbs[i];
          const pulse = 0.68 + 0.32 * Math.sin(t * b.speed + b.phase);
          if (b.sprite) {
            const s = b.baseScale * (0.85 + 0.3 * pulse);
            b.sprite.scale.set(s, s, 1);
            b.sprite.material.opacity = b.baseOpacity * pulse;
          }
          if (b.mesh && b.mesh.material) {
            b.mesh.material.color.copy(b.baseColor).multiplyScalar(0.75 + 0.35 * pulse);
          }
        }
      }

      if (tankSparkles && tankSparkleBaseY) {
        const pos = tankSparkles.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const y = ((tankSparkleBaseY[i] + t * 0.16) % 6.2) + 0.25;
          pos.setY(i, y);
        }
        pos.needsUpdate = true;
        tankSparkles.rotation.y = t * 0.03;
      }

      // Smooth Tank Recoil Spring Recovery
      if (tankRootGroup && Math.abs(tankRecoilZ) > 0.001) {
        tankRecoilZ *= 0.86;
        tankRootGroup.position.z = tankRecoilZ;
      } else if (tankRootGroup && tankRootGroup.position.z !== 0) {
        tankRootGroup.position.z = 0;
      }

      // Update 3D Muzzle Flash & Sparks
      for (let i = tankMuzzleEffects.length - 1; i >= 0; i--) {
        const fx = tankMuzzleEffects[i];
        const prog = (now - fx.start) / fx.duration;
        if (prog >= 1) {
          tankScene.remove(fx.flashMesh, fx.ringMesh, fx.blastLight);
          fx.flashMesh.geometry.dispose();
          fx.flashMesh.material.dispose();
          fx.ringMesh.geometry.dispose();
          fx.ringMesh.material.dispose();
          fx.sparks.forEach((s) => {
            tankScene.remove(s.mesh);
            s.mesh.geometry.dispose();
            s.mesh.material.dispose();
          });
          tankMuzzleEffects.splice(i, 1);
        } else {
          const flashFade = Math.max(0, 1 - prog * 3.5);
          fx.flashMesh.scale.setScalar(1 + prog * 3.4);
          fx.flashMesh.material.opacity = flashFade;
          fx.blastLight.intensity = 3.2 * flashFade;

          fx.ringMesh.scale.setScalar(1 + prog * 5.2);
          fx.ringMesh.material.opacity = Math.max(0, 1 - prog * 1.4);

          fx.sparks.forEach((s) => {
            s.mesh.position.x += s.vx;
            s.mesh.position.y += s.vy;
            s.mesh.position.z += s.vz;
            s.vy -= 0.004;
            s.mesh.material.opacity = 1 - prog;
          });
        }
      }

      // Smooth Cubic-Out Camera Glide
      if (tankCamTransition && tankCamera && tankControls) {
        const p = Math.min(1, (now - tankCamTransition.startTime) / tankCamTransition.duration);
        const ease = 1 - Math.pow(1 - p, 3);
        tankCamera.position.lerpVectors(tankCamTransition.startPos, tankCamTransition.endPos, ease);
        tankControls.target.lerpVectors(tankCamTransition.startTarget, tankCamTransition.endTarget, ease);
        if (p >= 1) tankCamTransition = null;
      }

      if (tankControls) {
        tankControls.autoRotate = tankAutoRotate;
        tankControls.update();
      }
      if (tankRenderer && tankScene && tankCamera) {
        tankRenderer.render(tankScene, tankCamera);
      }
    };
    render();
  }

  function stopTankRenderLoop() {
    if (tankAnimFrameId) {
      cancelAnimationFrame(tankAnimFrameId);
      tankAnimFrameId = null;
    }
  }

  async function initTank3DScene() {
    if (tankInitialized) {
      resizeTank3D();
      startTankRenderLoop();
      return;
    }
    if (typeof THREE === 'undefined' || !THREE.OBJLoader || !THREE.MTLLoader || !THREE.OrbitControls) {
      if (tank3dLoaderSub) tank3dLoaderSub.textContent = 'Ошибка: Three.js не загрузился (проверьте интернет)';
      return;
    }

    try {
      if (tank3dLoaderSub) tank3dLoaderSub.textContent = 'Загрузка 3D-геометрии и текстур камуфляжа...';
      const bundle = await loadBundleScript();

      if (tank3dLoaderSub) tank3dLoaderSub.textContent = 'Построение праздничного 3D-ангара...';
      await new Promise((r) => setTimeout(r, 30));

      const w = tank3dStage.clientWidth || 960;
      const h = tank3dStage.clientHeight || 560;

      tankScene = new THREE.Scene();
      tankScene.fog = new THREE.FogExp2(0x16111d, 0.022);

      tankCamera = new THREE.PerspectiveCamera(42, w / h, 0.1, 120);
      tankRenderer = new THREE.WebGLRenderer({ canvas: tank3dCanvas, antialias: true, alpha: true });
      tankRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      tankRenderer.setSize(w, h, false);
      tankRenderer.outputEncoding = THREE.sRGBEncoding;
      tankRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      tankRenderer.toneMappingExposure = 1.04;
      tankRenderer.shadowMap.enabled = true;
      tankRenderer.shadowMap.type = THREE.PCFSoftShadowMap;

      tankControls = new THREE.OrbitControls(tankCamera, tank3dCanvas);
      tankControls.enableDamping = true;
      tankControls.dampingFactor = 0.06;
      tankControls.autoRotate = tankAutoRotate;
      tankControls.autoRotateSpeed = 1.15;
      tankControls.minDistance = 2.8;
      tankControls.maxDistance = 14.5;
      tankControls.maxPolarAngle = Math.PI * 0.48;
      tankControls.addEventListener('start', () => {
        tankCamTransition = null;
      });

      const hemi = new THREE.HemisphereLight(0xffe6c7, 0x2b1b12, 0.6);
      tankScene.add(hemi);

      const ambient = new THREE.AmbientLight(0xffdfb8, 0.34);
      tankScene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xffe0b2, 0.94);
      keyLight.position.set(5.5, 9.5, 6.5);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.left = -9;
      keyLight.shadow.camera.right = 9;
      keyLight.shadow.camera.top = 9;
      keyLight.shadow.camera.bottom = -9;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 28;
      keyLight.shadow.bias = -0.0005;
      tankScene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.36);
      rimLight.position.set(-7.5, 5.0, -5.5);
      tankScene.add(rimLight);

      const lampLights = [];
      [
        [0, 6.4, 2.5, 0xffb347, 0.9, 17],
        [0, 6.4, -2.5, 0xffaa44, 0.85, 17],
        [-5.8, 3.8, -6.2, 0xff9e5e, 0.55, 11],
        [5.8, 3.8, -6.2, 0xffd166, 0.55, 11],
      ].forEach(([lx, ly, lz, color, intensity, dist]) => {
        const pl = new THREE.PointLight(color, intensity, dist, 1.7);
        pl.position.set(lx, ly, lz);
        tankScene.add(pl);
        lampLights.push({ pl, baseIntensity: intensity });
      });
      tankHangarLights = { hemi, ambient, key: keyLight, rim: rimLight, lamps: lampLights };

      // ==================== PROCEDURAL COZY TEXTURES ====================
      function createWoodTexture({ base = '#7c4d2b', dark = '#4e2d16', light = '#9c663d', planks = 8, repeatX = 2, repeatY = 2 }) {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 512;
        const g = c.getContext('2d');
        g.fillStyle = base;
        g.fillRect(0, 0, 512, 512);

        const plankH = 512 / planks;
        for (let p = 0; p < planks; p++) {
          const y0 = p * plankH;
          const shade = (Math.random() - 0.5) * 26;
          g.fillStyle = p % 2 === 0 ? base : light;
          g.globalAlpha = 0.38;
          g.fillRect(0, y0, 512, plankH);
          g.globalAlpha = 1;

          for (let i = 0; i < 42; i++) {
            const gy = y0 + Math.random() * plankH;
            const gh = 1 + Math.random() * 2.2;
            g.fillStyle = Math.random() > 0.45 ? dark : light;
            g.globalAlpha = 0.14 + Math.random() * 0.18;
            g.fillRect(0, gy, 512, gh);
          }

          if (Math.random() > 0.45) {
            const kx = 50 + Math.random() * 412;
            const ky = y0 + plankH * (0.25 + Math.random() * 0.5);
            g.globalAlpha = 0.28;
            g.fillStyle = dark;
            g.beginPath();
            g.ellipse(kx, ky, 14 + Math.random() * 10, 4 + Math.random() * 3, 0, 0, Math.PI * 2);
            g.fill();
          }

          g.globalAlpha = 0.55;
          g.fillStyle = '#241308';
          g.fillRect(0, y0, 512, 2.2);
          g.globalAlpha = 0.18;
          g.fillStyle = '#f6d5a8';
          g.fillRect(0, y0 + 2.5, 512, 1.2);
          g.globalAlpha = 1;

          const jointX = ((p * 173 + 95) % 440) + 36;
          g.fillStyle = 'rgba(36, 19, 8, 0.55)';
          g.fillRect(jointX, y0, 2, plankH);
          if (shade > 0) {
            g.fillStyle = 'rgba(255, 224, 178, 0.05)';
            g.fillRect(0, y0, jointX, plankH);
          }
        }

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      function createBrickWainscotTexture() {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 256;
        const g = c.getContext('2d');
        g.fillStyle = '#2b2220';
        g.fillRect(0, 0, 512, 256);

        const brickPalette = ['#5c382c', '#6e4234', '#4d2f27', '#7a4b38', '#56362d'];
        const rows = 8;
        const cols = 8;
        const bh = 256 / rows;
        const bw = 512 / cols;
        for (let r = 0; r < rows; r++) {
          const offset = (r % 2) * (bw * 0.5);
          for (let col = -1; col <= cols; col++) {
            const x = col * bw + offset;
            const y = r * bh;
            g.fillStyle = brickPalette[(r * 5 + col + 8) % brickPalette.length];
            g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
            g.fillStyle = 'rgba(255, 215, 175, 0.08)';
            g.fillRect(x + 3, y + 3, bw - 6, 4);
          }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(5, 1.4);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      function createGlowSpriteTexture() {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        const g = c.getContext('2d');
        const grad = g.createRadialGradient(32, 32, 2, 32, 32, 32);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.72)');
        grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.18)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        g.fillStyle = grad;
        g.fillRect(0, 0, 64, 64);
        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      function createTurntableTexture() {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 512;
        const g = c.getContext('2d');
        const grad = g.createRadialGradient(256, 256, 24, 256, 256, 256);
        grad.addColorStop(0, '#3a2618');
        grad.addColorStop(0.55, '#2b1c12');
        grad.addColorStop(0.88, '#1f1510');
        grad.addColorStop(1, '#4a301d');
        g.fillStyle = grad;
        g.fillRect(0, 0, 512, 512);

        g.strokeStyle = 'rgba(251, 191, 36, 0.25)';
        g.lineWidth = 2;
        for (let i = 0; i < 36; i++) {
          const a = (i / 36) * Math.PI * 2;
          const r1 = i % 3 === 0 ? 210 : 225;
          g.beginPath();
          g.moveTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1);
          g.lineTo(256 + Math.cos(a) * 244, 256 + Math.sin(a) * 244);
          g.stroke();
        }
        g.strokeStyle = 'rgba(251, 191, 36, 0.45)';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(256, 256, 200, 0, Math.PI * 2);
        g.stroke();

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      function createFestiveBannerTexture() {
        const c = document.createElement('canvas');
        c.width = 1024;
        c.height = 256;
        const g = c.getContext('2d');

        const bg = g.createLinearGradient(0, 0, 1024, 256);
        bg.addColorStop(0, '#5a1622');
        bg.addColorStop(0.5, '#7c1d2b');
        bg.addColorStop(1, '#5a1622');
        g.fillStyle = bg;
        g.fillRect(0, 0, 1024, 256);

        g.strokeStyle = '#f5c451';
        g.lineWidth = 8;
        g.strokeRect(14, 14, 996, 228);
        g.strokeStyle = 'rgba(253, 230, 138, 0.5)';
        g.lineWidth = 2;
        g.strokeRect(26, 26, 972, 204);

        const drawStar = (cx, cy, r) => {
          g.fillStyle = '#fbbf24';
          g.beginPath();
          for (let i = 0; i < 10; i++) {
            const rad = i % 2 === 0 ? r : r * 0.45;
            const ang = (i * Math.PI) / 5 - Math.PI / 2;
            const sx = cx + Math.cos(ang) * rad;
            const sy = cy + Math.sin(ang) * rad;
            if (i === 0) g.moveTo(sx, sy);
            else g.lineTo(sx, sy);
          }
          g.closePath();
          g.fill();
        };
        drawStar(86, 128, 28);
        drawStar(938, 128, 28);
        drawStar(150, 74, 12);
        drawStar(874, 74, 12);
        drawStar(150, 182, 12);
        drawStar(874, 182, 12);

        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = '#fef3c7';
        g.font = 'bold 62px "Segoe UI", Arial, sans-serif';
        g.fillText('С ДНЁМ РОЖДЕНИЯ!', 512, 104);

        g.fillStyle = '#fcd34d';
        g.font = 'bold 28px "Segoe UI", Arial, sans-serif';
        g.fillText('★  ДАНИЛЬЧИК  •  T-72AV (TURMS-T)  ★', 512, 174);

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      const honeyWoodTex = createWoodTexture({ base: '#8c552b', dark: '#542e14', light: '#b37440', planks: 8, repeatX: 2, repeatY: 2 });
      const darkTimberTex = createWoodTexture({ base: '#4a2c17', dark: '#29160a', light: '#633c20', planks: 5, repeatX: 1, repeatY: 2 });
      const floorPlankTex = createWoodTexture({ base: '#593720', dark: '#361f10', light: '#73492c', planks: 10, repeatX: 6, repeatY: 6 });
      const brickTex = createBrickWainscotTexture();
      const glowTex = createGlowSpriteTexture();

      const honeyWoodMat = new THREE.MeshLambertMaterial({ map: honeyWoodTex });
      const darkTimberMat = new THREE.MeshLambertMaterial({ map: darkTimberTex });
      const floorWoodMat = new THREE.MeshLambertMaterial({ map: floorPlankTex });
      const brickMat = new THREE.MeshLambertMaterial({ map: brickTex });
      const brassMat = new THREE.MeshPhongMaterial({ color: 0xd99b38, shininess: 45, specular: 0xffe4a0 });
      const ironMat = new THREE.MeshLambertMaterial({ color: 0x262930 });

      const hangarEnv = new THREE.Group();
      tankAnimatedBulbs = [];

      const floorMesh = new THREE.Mesh(new THREE.CircleGeometry(24, 64), floorWoodMat);
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.position.y = -0.04;
      floorMesh.receiveShadow = true;
      hangarEnv.add(floorMesh);

      const turntable = new THREE.Mesh(
        new THREE.CylinderGeometry(4.25, 4.42, 0.08, 64),
        new THREE.MeshLambertMaterial({ map: createTurntableTexture() })
      );
      turntable.position.y = -0.01;
      turntable.receiveShadow = true;
      hangarEnv.add(turntable);

      const brassTrimRing = new THREE.Mesh(new THREE.TorusGeometry(4.27, 0.045, 10, 72), brassMat);
      brassTrimRing.rotation.x = Math.PI / 2;
      brassTrimRing.position.y = 0.025;
      hangarEnv.add(brassTrimRing);

      const glowFloorRing = new THREE.Mesh(
        new THREE.RingGeometry(3.35, 3.43, 72),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.42 })
      );
      glowFloorRing.rotation.x = -Math.PI / 2;
      glowFloorRing.position.y = 0.032;
      hangarEnv.add(glowFloorRing);

      const carpetMat = new THREE.MeshLambertMaterial({ color: 0x7f1d2d });
      const carpetTrimMat = new THREE.MeshLambertMaterial({ color: 0xd4a038 });
      [
        [0, 6.9, 2.4, 4.4],
        [-6.6, 0, 4.0, 2.2],
        [6.6, 0, 4.0, 2.2],
      ].forEach(([rx, rz, rw, rd]) => {
        const rug = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.02, rd), carpetMat);
        rug.position.set(rx, -0.025, rz);
        rug.receiveShadow = true;
        const trim = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.14, 0.015, rd + 0.14), carpetTrimMat);
        trim.position.set(rx, -0.029, rz);
        trim.receiveShadow = true;
        hangarEnv.add(rug, trim);
      });

      const backBrick = new THREE.Mesh(new THREE.BoxGeometry(20, 1.5, 0.3), brickMat);
      backBrick.position.set(0, 0.75, -9.65);
      backBrick.receiveShadow = true;
      const backWood = new THREE.Mesh(new THREE.BoxGeometry(20, 6.2, 0.25), honeyWoodMat);
      backWood.position.set(0, 4.6, -9.68);
      backWood.receiveShadow = true;
      const backRail = new THREE.Mesh(new THREE.BoxGeometry(20, 0.16, 0.38), darkTimberMat);
      backRail.position.set(0, 1.54, -9.62);
      hangarEnv.add(backBrick, backWood, backRail);

      [-1, 1].forEach((side) => {
        const wallX = side * 9.55;
        const sideBrick = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.5, 19.6), brickMat);
        sideBrick.position.set(wallX, 0.75, 0);
        sideBrick.receiveShadow = true;
        const sideWood = new THREE.Mesh(new THREE.BoxGeometry(0.25, 5.8, 19.6), honeyWoodMat);
        sideWood.position.set(wallX + side * 0.04, 4.4, 0);
        sideWood.receiveShadow = true;
        const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 19.6), darkTimberMat);
        sideRail.position.set(wallX, 1.54, 0);
        hangarEnv.add(sideBrick, sideWood, sideRail);

        [-5.0, 0.0].forEach((wz) => {
          const winGroup = new THREE.Group();
          const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.5), new THREE.MeshBasicMaterial({ color: 0x162647 }));
          glass.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
          glass.position.set(wallX - side * 0.12, 3.65, wz);
          winGroup.add(glass);

          const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 3.45), darkTimberMat);
          frameTop.position.set(wallX - side * 0.16, 4.95, wz);
          const frameBot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 3.55), darkTimberMat);
          frameBot.position.set(wallX - side * 0.18, 2.35, wz);
          const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.5, 0.1), darkTimberMat);
          mullionV.position.set(wallX - side * 0.15, 3.65, wz);
          const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 3.2), darkTimberMat);
          mullionH.position.set(wallX - side * 0.15, 3.65, wz);
          winGroup.add(frameTop, frameBot, mullionV, mullionH);
          hangarEnv.add(winGroup);
        });
      });

      const lanternGlowMat = new THREE.MeshBasicMaterial({ color: 0xffdf91 });
      [-7.5, -2.5, 2.5, 7.5].forEach((zPos, idx) => {
        const truss = new THREE.Group();
        [-9.0, 9.0].forEach((xPos) => {
          const col = new THREE.Mesh(new THREE.BoxGeometry(0.48, 7.2, 0.48), darkTimberMat);
          col.position.set(xPos, 3.6, zPos);
          col.castShadow = true;
          col.receiveShadow = true;
          const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.4, 0.68), brickMat);
          plinth.position.set(xPos, 0.2, zPos);
          truss.add(col, plinth);
        });

        const tieBeam = new THREE.Mesh(new THREE.BoxGeometry(18.5, 0.36, 0.4), darkTimberMat);
        tieBeam.position.set(0, 7.15, zPos);
        const kingPost = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.7, 0.32), darkTimberMat);
        kingPost.position.set(0, 8.5, zPos);
        truss.add(tieBeam, kingPost);

        [-1, 1].forEach((side) => {
          const rafter = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.34, 0.36), darkTimberMat);
          rafter.position.set(side * 4.55, 8.55, zPos);
          rafter.rotation.z = side * -0.295;
          const brace = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.24, 0.26), honeyWoodMat);
          brace.position.set(side * 8.15, 6.35, zPos);
          brace.rotation.z = side * 0.78;
          truss.add(rafter, brace);
        });

        if (idx === 1 || idx === 2) {
          const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 8), ironMat);
          cord.position.set(0, 6.72, zPos);
          const cap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.22, 8), brassMat);
          cap.position.set(0, 6.32, zPos);
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 14), lanternGlowMat);
          bulb.position.set(0, 6.1, zPos);
          const halo = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: glowTex,
              color: 0xffbe55,
              transparent: true,
              opacity: 0.72,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          halo.position.copy(bulb.position);
          halo.scale.set(1.6, 1.6, 1);
          truss.add(cord, cap, bulb, halo);
        }

        hangarEnv.add(truss);
      });

      [-1, 1].forEach((side) => {
        const roofPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(9.8, 19.6),
          new THREE.MeshLambertMaterial({ map: honeyWoodTex, side: THREE.FrontSide })
        );
        roofPlane.position.set(side * 4.6, 8.72, 0);
        roofPlane.rotation.x = Math.PI / 2;
        roofPlane.rotation.y = side * 0.295;
        hangarEnv.add(roofPlane);
      });

      const bannerFrame = new THREE.Mesh(new THREE.BoxGeometry(7.9, 2.05, 0.14), darkTimberMat);
      bannerFrame.position.set(0, 4.35, -9.46);
      const bannerCanvasMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(7.5, 1.75),
        new THREE.MeshBasicMaterial({ map: createFestiveBannerTexture() })
      );
      bannerCanvasMesh.position.set(0, 4.35, -9.37);
      hangarEnv.add(bannerFrame, bannerCanvasMesh);

      const garlandColors = [0xff4d6d, 0xffd166, 0x38bdf8, 0x4ade80, 0xfb923c, 0xe879f9];
      const pineMat1 = new THREE.MeshLambertMaterial({ color: 0x1b5e36 });
      const pineMat2 = new THREE.MeshLambertMaterial({ color: 0x257a47 });

      function addCatenaryGarland(pStart, pEnd, { sag = 0.75, bulbCount = 15, pine = true, flags = false } = {}) {
        const mid = new THREE.Vector3().addVectors(pStart, pEnd).multiplyScalar(0.5);
        mid.y -= sag;
        const curve = new THREE.QuadraticBezierCurve3(pStart, mid, pEnd);

        const wireGeo = new THREE.TubeGeometry(curve, 28, 0.024, 6, false);
        const wire = new THREE.Mesh(wireGeo, ironMat);
        hangarEnv.add(wire);

        if (pine) {
          const pineSteps = bulbCount * 2;
          for (let i = 1; i < pineSteps; i++) {
            const pt = curve.getPoint(i / pineSteps);
            const tuft = new THREE.Mesh(
              new THREE.DodecahedronGeometry(0.11 + (i % 2) * 0.03, 0),
              i % 2 === 0 ? pineMat1 : pineMat2
            );
            tuft.position.copy(pt);
            tuft.rotation.set(i * 0.7, i * 1.1, i * 0.4);
            tuft.scale.set(1.1, 0.85, 1.1);
            hangarEnv.add(tuft);
          }
        }

        if (flags) {
          const flagCount = Math.max(6, Math.floor(bulbCount * 0.75));
          const tangent = new THREE.Vector3();
          for (let i = 1; i < flagCount; i++) {
            const u = i / flagCount;
            const pt = curve.getPoint(u);
            curve.getTangent(u, tangent);
            const fColor = garlandColors[i % garlandColors.length];
            const flag = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.34, 3), new THREE.MeshLambertMaterial({ color: fColor }));
            flag.position.set(pt.x, pt.y - 0.18, pt.z);
            flag.rotation.z = Math.PI;
            flag.rotation.y = Math.atan2(tangent.x, tangent.z);
            hangarEnv.add(flag);
          }
        }

        for (let i = 0; i <= bulbCount; i++) {
          const pt = curve.getPoint(i / bulbCount);
          const hex = garlandColors[i % garlandColors.length];
          const baseColor = new THREE.Color(hex);
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), new THREE.MeshBasicMaterial({ color: hex }));
          bulb.position.set(pt.x, pt.y - 0.06, pt.z);

          const sprite = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: glowTex,
              color: hex,
              transparent: true,
              opacity: 0.78,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          sprite.position.copy(bulb.position);
          sprite.scale.set(0.55, 0.55, 1);

          hangarEnv.add(bulb, sprite);
          tankAnimatedBulbs.push({
            mesh: bulb,
            sprite,
            baseColor,
            baseScale: 0.55,
            baseOpacity: 0.78,
            speed: 2.0 + (i % 5) * 0.45,
            phase: i * 0.85,
          });
        }
      }

      addCatenaryGarland(new THREE.Vector3(-8.8, 6.2, -9.25), new THREE.Vector3(0, 6.1, -9.25), { sag: 0.8, bulbCount: 12, pine: true, flags: true });
      addCatenaryGarland(new THREE.Vector3(0, 6.1, -9.25), new THREE.Vector3(8.8, 6.2, -9.25), { sag: 0.8, bulbCount: 12, pine: true, flags: true });

      [-8.75, 8.75].forEach((gx) => {
        addCatenaryGarland(new THREE.Vector3(gx, 5.8, -7.3), new THREE.Vector3(gx, 5.8, -2.7), { sag: 0.6, bulbCount: 9, pine: true, flags: true });
        addCatenaryGarland(new THREE.Vector3(gx, 5.8, -2.3), new THREE.Vector3(gx, 5.8, 2.3), { sag: 0.6, bulbCount: 9, pine: true, flags: true });
        addCatenaryGarland(new THREE.Vector3(gx, 5.8, 2.7), new THREE.Vector3(gx, 5.8, 7.3), { sag: 0.6, bulbCount: 9, pine: true, flags: false });
      });

      addCatenaryGarland(new THREE.Vector3(-8.6, 6.85, -7.4), new THREE.Vector3(8.6, 6.85, -2.6), { sag: 0.9, bulbCount: 18, pine: false, flags: false });
      addCatenaryGarland(new THREE.Vector3(8.6, 6.85, -7.4), new THREE.Vector3(-8.6, 6.85, -2.6), { sag: 0.9, bulbCount: 18, pine: false, flags: false });
      addCatenaryGarland(new THREE.Vector3(-8.6, 6.85, 2.4), new THREE.Vector3(8.6, 6.85, 7.2), { sag: 0.85, bulbCount: 16, pine: false, flags: false });

      function addFestiveTree(tx, tz, scale = 1.0) {
        const tree = new THREE.Group();
        tree.position.set(tx, 0, tz);
        tree.scale.setScalar(scale);

        const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.44, 0.62, 12), darkTimberMat);
        tub.position.y = 0.31;
        tub.castShadow = true;
        const tubBand = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.54, 0.08, 12), brassMat);
        tubBand.position.y = 0.5;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.9, 8), darkTimberMat);
        trunk.position.y = 0.8;
        tree.add(tub, tubBand, trunk);

        [
          [1.45, 1.35, 1.25],
          [1.22, 1.25, 1.95],
          [0.98, 1.15, 2.6],
          [0.74, 1.05, 3.2],
          [0.48, 0.9, 3.75],
        ].forEach(([r, h, y], idx) => {
          const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), idx % 2 === 0 ? pineMat1 : pineMat2);
          cone.position.y = y;
          cone.rotation.y = idx * 0.45;
          cone.castShadow = true;
          cone.receiveShadow = true;
          tree.add(cone);
        });

        const ornPalette = [0xef4444, 0xfbbf24, 0x38bdf8, 0xf472b6, 0xa78bfa];
        for (let i = 0; i < 22; i++) {
          const frac = i / 21;
          const oy = 0.95 + frac * 2.85;
          const radius = (1 - frac * 0.78) * 1.22;
          const angle = i * 1.65;
          const hex = ornPalette[i % ornPalette.length];

          const bauble = new THREE.Mesh(
            new THREE.SphereGeometry(0.085, 10, 10),
            new THREE.MeshPhongMaterial({ color: hex, shininess: 60, specular: 0xffffff })
          );
          bauble.position.set(Math.cos(angle) * radius, oy, Math.sin(angle) * radius);
          tree.add(bauble);

          if (i % 2 === 0) {
            const bAngle = angle + 0.45;
            const lightColor = i % 4 === 0 ? 0xffe066 : hex;
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshBasicMaterial({ color: lightColor }));
            bulb.position.set(Math.cos(bAngle) * (radius + 0.04), oy + 0.08, Math.sin(bAngle) * (radius + 0.04));
            const sprite = new THREE.Sprite(
              new THREE.SpriteMaterial({
                map: glowTex,
                color: lightColor,
                transparent: true,
                opacity: 0.85,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              })
            );
            sprite.position.copy(bulb.position);
            sprite.scale.set(0.48, 0.48, 1);
            tree.add(bulb, sprite);
            tankAnimatedBulbs.push({
              mesh: bulb,
              sprite,
              baseColor: new THREE.Color(lightColor),
              baseScale: 0.48,
              baseOpacity: 0.85,
              speed: 2.4 + (i % 4) * 0.5,
              phase: i * 0.9,
            });
          }
        }

        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
        star.position.y = 4.3;
        star.scale.set(1, 1.3, 0.5);
        const starHalo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: 0xffd166,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        starHalo.position.copy(star.position);
        starHalo.scale.set(1.25, 1.25, 1);
        tree.add(star, starHalo);

        hangarEnv.add(tree);
      }

      addFestiveTree(-6.8, -6.9, 1.08);
      addFestiveTree(6.8, -6.9, 1.05);

      function addGiftBox(gx, gy, gz, w, h, d, boxColor, ribbonColor, rotY = 0) {
        const gift = new THREE.Group();
        gift.position.set(gx, gy + h * 0.5, gz);
        gift.rotation.y = rotY;

        const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: boxColor }));
        box.castShadow = true;
        box.receiveShadow = true;
        gift.add(box);

        const rMat = new THREE.MeshPhongMaterial({ color: ribbonColor, shininess: 40, specular: 0xfff3d1 });
        const rib1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, h + 0.02, Math.min(w, d) * 0.18), rMat);
        const rib2 = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w, d) * 0.18, h + 0.02, d + 0.03), rMat);
        gift.add(rib1, rib2);

        [-1, 1].forEach((dir) => {
          const loop = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 14), rMat);
          loop.position.set(dir * 0.09, h * 0.5 + 0.06, 0);
          loop.rotation.y = dir * 0.4;
          loop.rotation.x = Math.PI * 0.25;
          gift.add(loop);
        });

        hangarEnv.add(gift);
      }

      addGiftBox(-5.6, 0, -6.2, 0.85, 0.65, 0.85, 0xdc2626, 0xfbbf24, 0.3);
      addGiftBox(-6.3, 0, -5.4, 0.68, 0.52, 0.68, 0x2563eb, 0xfef3c7, -0.25);
      addGiftBox(-5.5, 0.65, -6.2, 0.52, 0.42, 0.52, 0x16a34a, 0xfbbf24, 0.65);

      addGiftBox(5.6, 0, -6.1, 0.9, 0.62, 0.82, 0x9333ea, 0xfde047, -0.35);
      addGiftBox(6.4, 0, -5.3, 0.65, 0.55, 0.65, 0xe11d48, 0xffffff, 0.2);
      addGiftBox(5.6, 0.62, -6.1, 0.48, 0.38, 0.48, 0x0ea5e9, 0xfbbf24, 0.15);

      [
        [-7.2, 0.42, 3.6, 0.28],
        [-6.3, 0.34, 4.4, -0.18],
        [7.1, 0.42, 3.8, -0.24],
      ].forEach(([cx, cy, cz, rot]) => {
        const crate = new THREE.Mesh(new THREE.BoxGeometry(1.15, cy * 2, 0.88), honeyWoodMat);
        crate.position.set(cx, cy, cz);
        crate.rotation.y = rot;
        crate.castShadow = true;
        crate.receiveShadow = true;
        const band = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.11, 0.91), brassMat);
        band.position.copy(crate.position);
        band.rotation.y = rot;
        hangarEnv.add(crate, band);
      });

      [
        [-7.6, -2.2],
        [7.6, -2.0],
        [7.4, 4.8],
      ].forEach(([bx, bz]) => {
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.05, 14), darkTimberMat);
        barrel.position.set(bx, 0.52, bz);
        barrel.castShadow = true;
        barrel.receiveShadow = true;
        const hoop1 = new THREE.Mesh(new THREE.TorusGeometry(0.425, 0.025, 8, 16), brassMat);
        hoop1.rotation.x = Math.PI / 2;
        hoop1.position.set(bx, 0.28, bz);
        const hoop2 = hoop1.clone();
        hoop2.position.set(bx, 0.78, bz);
        hangarEnv.add(barrel, hoop1, hoop2);
      });

      const sparkleCount = 120;
      const sparklePos = new Float32Array(sparkleCount * 3);
      tankSparkleBaseY = new Float32Array(sparkleCount);
      for (let i = 0; i < sparkleCount; i++) {
        sparklePos[i * 3] = (Math.random() - 0.5) * 15.5;
        const y = Math.random() * 6.2;
        sparklePos[i * 3 + 1] = y;
        tankSparkleBaseY[i] = y;
        sparklePos[i * 3 + 2] = (Math.random() - 0.5) * 15.5;
      }
      const sparkleGeo = new THREE.BufferGeometry();
      sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePos, 3));
      const sparkleMat = new THREE.PointsMaterial({
        map: glowTex,
        color: 0xffdf8e,
        size: 0.16,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      tankSparkles = new THREE.Points(sparkleGeo, sparkleMat);
      hangarEnv.add(tankSparkles);

      tankScene.add(hangarEnv);

      // Custom LoadingManager resolving textures from base64 bundle (zero CORS on file:///)
      const manager = new THREE.LoadingManager();
      manager.setURLModifier((url) => {
        const clean = url.replace(/^\.?\//, '');
        if (bundle.textures[clean]) return bundle.textures[clean];
        const idx = clean.indexOf('textures/');
        if (idx !== -1 && bundle.textures[clean.slice(idx)]) {
          return bundle.textures[clean.slice(idx)];
        }
        return url;
      });

      const mtlLoader = new THREE.MTLLoader(manager);
      const materials = mtlLoader.parse(bundle.mtl, '');
      materials.preload();

      const objLoader = new THREE.OBJLoader(manager);
      objLoader.setMaterials(materials);
      const obj = objLoader.parse(bundle.obj);

      const box = new THREE.Box3().setFromObject(obj);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = 6.2 / maxDim;
      obj.scale.setScalar(scale);
      obj.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

      obj.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => {
            if (!m) return;
            if (m.map) {
              m.map.encoding = THREE.sRGBEncoding;
              m.map.needsUpdate = true;
            }
            if (m.specular) m.specular.setHex(0x1e242b);
            if (typeof m.shininess === 'number') m.shininess = 10;
            if (m.specularMap) m.specularMap = null;
            if (m.transparent && m.opacity < 0.25) m.depthWrite = false;

            m.userData = m.userData || {};
            m.userData.orig = {
              map: m.map,
              color: m.color ? m.color.clone() : new THREE.Color(0xffffff),
              emissive: m.emissive ? m.emissive.clone() : new THREE.Color(0x000000),
            };
            m.needsUpdate = true;
          });
        }
      });

      tankRootGroup = new THREE.Group();
      tankRootGroup.add(obj);
      tankScene.add(tankRootGroup);
      tankRootGroup.updateMatrixWorld(true);

      const scaledBox = new THREE.Box3().setFromObject(tankRootGroup);
      const scaledSize = new THREE.Vector3();
      scaledBox.getSize(scaledSize);
      tankBaseCenterY = Math.max(0.8, (scaledBox.min.y + scaledBox.max.y) * 0.45);

      // Find exact tip of the 125mm gun barrel (vertices near max.z)
      let tipSumX = 0;
      let tipSumY = 0;
      let tipCount = 0;
      const tipThresholdZ = scaledBox.max.z - 0.08;
      const tmpV = new THREE.Vector3();
      tankRootGroup.traverse((child) => {
        if (child.isMesh && child.geometry && child.geometry.attributes && child.geometry.attributes.position) {
          const posAttr = child.geometry.attributes.position;
          for (let i = 0; i < posAttr.count; i++) {
            tmpV.fromBufferAttribute(posAttr, i).applyMatrix4(child.matrixWorld);
            if (tmpV.z >= tipThresholdZ) {
              tipSumX += tmpV.x;
              tipSumY += tmpV.y;
              tipCount++;
            }
          }
        }
      });

      tankMuzzleZ = scaledBox.max.z + 0.04;
      if (tipCount > 0) {
        tankMuzzleX = tipSumX / tipCount;
        tankMuzzleY = tipSumY / tipCount;
      } else {
        tankMuzzleX = 0;
        tankMuzzleY = scaledBox.min.y + scaledSize.y * 0.45;
      }

      applyTankCameraPreset('hero', true);
      setTankRenderMode(tankRenderMode);
      tankInitialized = true;
      if (tank3dLoader) tank3dLoader.classList.add('hidden');
      startTankRenderLoop();

      window.addEventListener('resize', resizeTank3D);
    } catch (err) {
      if (tank3dLoaderSub) {
        tank3dLoaderSub.textContent = `Ошибка загрузки: ${err.message}`;
      }
    }
  }

  function openTank3DModal() {
    if (!tank3dModal) return;
    tank3dModal.classList.remove('hidden');
    tank3dModal.classList.add('flex');
    unlockAchievement('tank_owner');
    initTank3DScene();
  }

  function closeTank3DModal() {
    if (!tank3dModal) return;
    tank3dModal.classList.add('hidden');
    tank3dModal.classList.remove('flex');
    stopTankRenderLoop();
  }

  if (closeTank3dBtn) {
    closeTank3dBtn.addEventListener('click', () => {
      audio.click();
      closeTank3DModal();
    });
  }
  if (tank3dModal) {
    tank3dModal.addEventListener('click', (e) => {
      if (e.target === tank3dModal) {
        audio.click();
        closeTank3DModal();
      }
    });
  }

  if (tankFireBtn) {
    tankFireBtn.addEventListener('click', fireTankCannon);
  }

  tankCamBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.click();
      applyTankCameraPreset(btn.dataset.cam);
    });
  });

  tankRenderBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.click();
      setTankRenderMode(btn.dataset.renderMode);
    });
  });

  if (tankAutoRotateBtn) {
    tankAutoRotateBtn.addEventListener('click', () => {
      audio.click();
      tankAutoRotate = !tankAutoRotate;
      tankAutoRotateBtn.textContent = tankAutoRotate ? 'ВРАЩЕНИЕ: ВКЛ' : 'ВРАЩЕНИЕ: ВЫКЛ';
      tankAutoRotateBtn.classList.toggle('bg-amber-500/20', tankAutoRotate);
      tankAutoRotateBtn.classList.toggle('border-amber-400/65', tankAutoRotate);
      tankAutoRotateBtn.classList.toggle('text-amber-200', tankAutoRotate);
      tankAutoRotateBtn.classList.toggle('bg-slate-800', !tankAutoRotate);
      tankAutoRotateBtn.classList.toggle('border-slate-500/50', !tankAutoRotate);
      tankAutoRotateBtn.classList.toggle('text-slate-300', !tankAutoRotate);
    });
  }

  if (tankResetCamBtn) {
    tankResetCamBtn.addEventListener('click', () => {
      audio.click();
      applyTankCameraPreset('hero');
    });
  }

  // ==================== KEYBOARD SHORTCUTS ====================
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (tank3dModal && !tank3dModal.classList.contains('hidden')) {
        closeTank3DModal();
      } else if (giftsModal && !giftsModal.classList.contains('hidden')) {
        closeGiftsModal();
      } else if (victoryModal && !victoryModal.classList.contains('hidden')) {
        closeVictoryModal();
      }
    } else if (
      e.key === 'Enter' &&
      introSplash &&
      !introSplash.classList.contains('hidden') &&
      !introSplash.classList.contains('intro-fade-out')
    ) {
      enterSiteBtn.click();
    }
  });

  // ==================== INTRO SPLASH SCREEN ====================
  const introSplash = document.getElementById('intro-splash');
  const enterSiteBtn = document.getElementById('enter-site-btn');

  if (introSplash && enterSiteBtn) {
    enterSiteBtn.addEventListener('click', () => {
      audio.battleVictory();
      launchCelebrationConfetti();

      introSplash.classList.add('intro-fade-out');
      document.body.classList.remove('overflow-hidden');
      document.body.classList.add('overflow-x-hidden');

      setTimeout(() => {
        introSplash.classList.add('hidden');
        unlockAchievement('enter_hangar');
      }, 780);
    });
  }

  // Initial Hangar Render
  renderHangarUnit('danilchik', false, false);
})();

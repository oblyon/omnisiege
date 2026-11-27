/* Definizioni Nemici Tematici (6 Zone) */
/* 14 TIPI DI NEMICI TEMATICI CON ABILITÀ SPECIALI */
export const ENEMY_DEFS = {
    // Zona 1: Cintura Orbitale
    drone:        { name: 'Drone Base',          hp: 40,  spd: 54, armor: 0.06, dmg: 10, reward: 9,  r: 12, color: '#ef4444', shape: 'circle' },
    scout:        { name: 'Scout Runner',        hp: 25,  spd: 92, armor: 0.00, dmg: 8,  reward: 10, r: 10, color: '#facc15', shape: 'tri' },
    armored:      { name: 'Corazzato',           hp: 112, spd: 34, armor: 0.36, dmg: 20, reward: 16, r: 16, color: '#94a3b8', shape: 'hex' },
    boss_orbital: { name: 'Incrociatore',        hp: 580, spd: 25, armor: 0.38, dmg: 55, reward: 85, r: 26, color: '#38bdf8', shape: 'oct', boss: true },

    // Zona 2: Dune Cremisi
    raider:       { name: 'Predone Dune',        hp: 34,  spd: 96, armor: 0.04, dmg: 10, reward: 11, r: 11, color: '#fb923c', shape: 'tri' },
    scarab:       { name: 'Scarabeo Corazzato',  hp: 128, spd: 36, armor: 0.44, dmg: 22, reward: 18, r: 16, color: '#d97706', shape: 'hex' },
    scorpion:     { name: 'Scorpione Acido',     hp: 62,  spd: 62, armor: 0.14, dmg: 18, reward: 13, r: 13, color: '#f59e0b', shape: 'diamond' },
    boss_dune:    { name: 'Colosso Sabbie',      hp: 660, spd: 24, armor: 0.46, dmg: 60, reward: 95, r: 27, color: '#f97316', shape: 'oct', boss: true },

    // Zona 3: Ghiacciaio Criogenico
    shard:        { name: 'Scheggia Glaciale',   hp: 44,  spd: 82, armor: 0.10, dmg: 12, reward: 12, r: 11, color: '#7dd3fc', shape: 'diamond', slowResist: 0.65 },
    frost_golem:  { name: 'Golem di Brina',      hp: 145, spd: 32, armor: 0.34, dmg: 24, reward: 19, r: 17, color: '#0ea5e9', shape: 'hex', regenPct: 0.025 },
    cryo_wraith:  { name: 'Spettro Crio',        hp: 54,  spd: 70, armor: 0.12, dmg: 14, reward: 14, r: 12, color: '#67e8f9', shape: 'tri', shieldRatio: 0.45 },
    boss_frost:   { name: 'Titano Permafrost',   hp: 740, spd: 23, armor: 0.40, dmg: 65, reward: 105, r: 28, color: '#38bdf8', shape: 'oct', boss: true, regenPct: 0.012, slowResist: 0.5 },

    // Zona 4: Forgia Vulcanica
    magma_imp:    { name: 'Imp di Magma',        hp: 36,  spd: 98, armor: 0.05, dmg: 11, reward: 11, r: 10, color: '#f87171', shape: 'tri', burnImmune: true },
    obsidian:     { name: 'Colosso Ossidiana',   hp: 165, spd: 30, armor: 0.52, dmg: 26, reward: 21, r: 17, color: '#57534e', shape: 'hex', burnImmune: true },
    pyro:         { name: 'Piromante',           hp: 74,  spd: 58, armor: 0.16, dmg: 18, reward: 15, r: 13, color: '#ea580c', shape: 'diamond', explodeOnDeath: 28 },
    boss_magma:   { name: 'Signore Caldera',     hp: 820, spd: 24, armor: 0.48, dmg: 70, reward: 115, r: 28, color: '#ef4444', shape: 'oct', boss: true, burnImmune: true },

    // Zona 5: Santuario Arcano
    acolyte:      { name: 'Acolito Etereo',      hp: 62,  spd: 66, armor: 0.12, dmg: 15, reward: 14, r: 12, color: '#c084fc', shape: 'diamond', shieldRatio: 0.65 },
    runic:        { name: 'Costrutto Runico',    hp: 155, spd: 35, armor: 0.30, dmg: 25, reward: 20, r: 17, color: '#a855f7', shape: 'hex', magicResist: 0.5 },
    weaver:       { name: 'Tessitore Flusso',    hp: 78,  spd: 62, armor: 0.15, dmg: 17, reward: 16, r: 13, color: '#e879f9', shape: 'tri', frenzyLowHp: true },
    boss_arcane:  { name: 'Arconte Arcano',      hp: 900, spd: 25, armor: 0.36, dmg: 75, reward: 125, r: 28, color: '#d946ef', shape: 'oct', boss: true, shieldRatio: 0.45 },

    // Zona 6: Singolarità del Vuoto
    void_split:   { name: 'Divoratore Vuoto',    hp: 98,  spd: 56, armor: 0.20, dmg: 18, reward: 16, r: 15, color: '#ec4899', shape: 'diamond', splitInto: 'void_mite' },
    void_mite:    { name: 'Frammento Vuoto',     hp: 28,  spd: 94, armor: 0.00, dmg: 8,  reward: 5,  r: 8,  color: '#f472b6', shape: 'circle' },
    juggernaut:   { name: 'Juggernaut Stellare', hp: 195, spd: 30, armor: 0.52, dmg: 30, reward: 24, r: 18, color: '#818cf8', shape: 'hex', shieldRatio: 0.35 },
    phase_stalk:  { name: 'Assassino Fase',      hp: 52,  spd: 108, armor: 0.08, dmg: 16, reward: 15, r: 11, color: '#f43f5e', shape: 'tri' },
    boss_void:    { name: 'Leviatano Vuoto',     hp: 1080, spd: 24, armor: 0.48, dmg: 85, reward: 150, r: 30, color: '#f43f5e', shape: 'oct', boss: true, shieldRatio: 0.5 }
};

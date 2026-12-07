/* Definizioni Nemici Tematici (8 Zone, 32+ Nemici con Medico, Sciame, Stealth, Scudi & Boss) */
export const ENEMY_DEFS = {
    // Zona 1: Cintura Orbitale
    drone:        { name: 'Drone Base',          hp: 40,   spd: 54,  armor: 0.06, dmg: 10, reward: 9,   r: 12, color: '#ef4444', shape: 'circle' },
    scout:        { name: 'Scout Runner',        hp: 25,   spd: 92,  armor: 0.00, dmg: 8,  reward: 10,  r: 10, color: '#facc15', shape: 'tri' },
    armored:      { name: 'Corazzato',           hp: 112,  spd: 34,  armor: 0.36, dmg: 20, reward: 16,  r: 16, color: '#94a3b8', shape: 'hex' },
    medic_drone:  { name: 'Drone Medico',        hp: 58,   spd: 52,  armor: 0.10, dmg: 10, reward: 14,  r: 12, color: '#34d399', shape: 'circle', healAura: 0.06, healRange: 95 },
    boss_orbital: { name: 'Incrociatore',        hp: 580,  spd: 25,  armor: 0.38, dmg: 55, reward: 85,  r: 26, color: '#38bdf8', shape: 'oct', boss: true },

    // Zona 2: Dune Cremisi
    raider:       { name: 'Predone Dune',        hp: 34,   spd: 96,  armor: 0.04, dmg: 10, reward: 11,  r: 11, color: '#fb923c', shape: 'tri' },
    scarab:       { name: 'Scarabeo Corazzato',  hp: 128,  spd: 36,  armor: 0.44, dmg: 22, reward: 18,  r: 16, color: '#d97706', shape: 'hex' },
    scorpion:     { name: 'Scorpione Acido',     hp: 62,   spd: 62,  armor: 0.14, dmg: 18, reward: 13,  r: 13, color: '#f59e0b', shape: 'diamond' },
    dune_swarm:   { name: 'Nido Sabbia',         hp: 70,   spd: 50,  armor: 0.14, dmg: 14, reward: 15,  r: 14, color: '#fbbf24', shape: 'diamond', splitInto: 'sand_mite', splitCount: 2 },
    sand_mite:    { name: 'Larva Dune',          hp: 20,   spd: 98,  armor: 0.00, dmg: 6,  reward: 4,   r: 7,  color: '#fde047', shape: 'circle' },
    boss_dune:    { name: 'Colosso Sabbie',      hp: 660,  spd: 24,  armor: 0.46, dmg: 60, reward: 95,  r: 27, color: '#f97316', shape: 'oct', boss: true },

    // Zona 3: Ghiacciaio Criogenico
    shard:        { name: 'Scheggia Glaciale',   hp: 44,   spd: 82,  armor: 0.10, dmg: 12, reward: 12,  r: 11, color: '#7dd3fc', shape: 'diamond', slowResist: 0.65 },
    frost_golem:  { name: 'Golem di Brina',      hp: 145,  spd: 32,  armor: 0.34, dmg: 24, reward: 19,  r: 17, color: '#0ea5e9', shape: 'hex', regenPct: 0.025 },
    cryo_wraith:  { name: 'Spettro Crio',        hp: 54,   spd: 70,  armor: 0.12, dmg: 14, reward: 14,  r: 12, color: '#67e8f9', shape: 'tri', shieldRatio: 0.45 },
    cryo_healer:  { name: 'Oracolo Glaciale',    hp: 68,   spd: 48,  armor: 0.15, dmg: 14, reward: 16,  r: 13, color: '#22d3ee', shape: 'diamond', shieldRatio: 0.35, healAura: 0.075, healRange: 105 },
    boss_frost:   { name: 'Titano Permafrost',   hp: 740,  spd: 23,  armor: 0.40, dmg: 65, reward: 105, r: 28, color: '#38bdf8', shape: 'oct', boss: true, regenPct: 0.012, slowResist: 0.5 },

    // Zona 4: Forgia Vulcanica
    magma_imp:    { name: 'Imp di Magma',        hp: 36,   spd: 98,  armor: 0.05, dmg: 11, reward: 11,  r: 10, color: '#f87171', shape: 'tri', burnImmune: true },
    obsidian:     { name: 'Colosso Ossidiana',   hp: 165,  spd: 30,  armor: 0.52, dmg: 26, reward: 21,  r: 17, color: '#57534e', shape: 'hex', burnImmune: true },
    pyro:         { name: 'Piromante',           hp: 74,   spd: 58,  armor: 0.16, dmg: 18, reward: 15,  r: 13, color: '#ea580c', shape: 'diamond', explodeOnDeath: 28 },
    ash_runner:   { name: 'Furia Cenere',        hp: 56,   spd: 86,  armor: 0.08, dmg: 16, reward: 15,  r: 11, color: '#fb7185', shape: 'tri', burnImmune: true, frenzyLowHp: true },
    boss_magma:   { name: 'Signore Caldera',     hp: 820,  spd: 24,  armor: 0.48, dmg: 70, reward: 115, r: 28, color: '#ef4444', shape: 'oct', boss: true, burnImmune: true },

    // Zona 5: Santuario Arcano
    acolyte:      { name: 'Acolito Etereo',      hp: 62,   spd: 66,  armor: 0.12, dmg: 15, reward: 14,  r: 12, color: '#c084fc', shape: 'diamond', shieldRatio: 0.65 },
    runic:        { name: 'Costrutto Runico',    hp: 155,  spd: 35,  armor: 0.30, dmg: 25, reward: 20,  r: 17, color: '#a855f7', shape: 'hex', magicResist: 0.5 },
    weaver:       { name: 'Tessitore Flusso',    hp: 78,   spd: 62,  armor: 0.15, dmg: 17, reward: 16,  r: 13, color: '#e879f9', shape: 'tri', frenzyLowHp: true },
    arcane_medic: { name: 'Sacerdote Runico',    hp: 82,   spd: 52,  armor: 0.16, dmg: 15, reward: 18,  r: 13, color: '#f0abfc', shape: 'circle', shieldRatio: 0.5, healAura: 0.08, healRange: 110 },
    boss_arcane:  { name: 'Arconte Arcano',      hp: 900,  spd: 25,  armor: 0.36, dmg: 75, reward: 125, r: 28, color: '#d946ef', shape: 'oct', boss: true, shieldRatio: 0.45 },

    // Zona 6: Singolarità del Vuoto
    void_split:   { name: 'Divoratore Vuoto',    hp: 98,   spd: 56,  armor: 0.20, dmg: 18, reward: 16,  r: 15, color: '#ec4899', shape: 'diamond', splitInto: 'void_mite', splitCount: 2 },
    void_mite:    { name: 'Frammento Vuoto',     hp: 28,   spd: 94,  armor: 0.00, dmg: 8,  reward: 5,   r: 8,  color: '#f472b6', shape: 'circle' },
    juggernaut:   { name: 'Juggernaut Stellare', hp: 195,  spd: 30,  armor: 0.52, dmg: 30, reward: 24,  r: 18, color: '#818cf8', shape: 'hex', shieldRatio: 0.35 },
    phase_stalk:  { name: 'Assassino Fase',      hp: 52,   spd: 108, armor: 0.08, dmg: 16, reward: 15,  r: 11, color: '#f43f5e', shape: 'tri', dashBurst: true },
    boss_void:    { name: 'Leviatano Vuoto',     hp: 1080, spd: 24,  armor: 0.48, dmg: 85, reward: 150, r: 30, color: '#f43f5e', shape: 'oct', boss: true, shieldRatio: 0.5 },

    // Zona 7: Cittadella Cybernetica
    cyber_bot:     { name: 'Automa Cyber',       hp: 86,   spd: 64,  armor: 0.22, dmg: 18, reward: 17,  r: 13, color: '#10b981', shape: 'diamond', shieldRatio: 0.40 },
    cyber_stealth: { name: 'Spettro Olografico', hp: 60,   spd: 112, armor: 0.08, dmg: 17, reward: 17,  r: 11, color: '#2dd4bf', shape: 'tri', dashBurst: true, slowResist: 0.45 },
    cyber_titan:   { name: 'Sentinella Mecha',   hp: 225,  spd: 31,  armor: 0.54, dmg: 34, reward: 27,  r: 19, color: '#059669', shape: 'hex', shieldRatio: 0.45, regenPct: 0.015 },
    cyber_medic:   { name: 'Riparatore Nano',    hp: 94,   spd: 54,  armor: 0.20, dmg: 16, reward: 20,  r: 13, color: '#6ee7b7', shape: 'circle', shieldRatio: 0.40, healAura: 0.09, healRange: 115 },
    boss_cyber:    { name: 'Matrice Omega',      hp: 1260, spd: 25,  armor: 0.50, dmg: 92, reward: 180, r: 30, color: '#10b981', shape: 'oct', boss: true, shieldRatio: 0.65, regenPct: 0.012 },

    // Zona 8: Nucleo Solare
    solar_flare:  { name: 'Fiamma Solare',       hp: 96,   spd: 72,  armor: 0.18, dmg: 20, reward: 19,  r: 13, color: '#f59e0b', shape: 'diamond', burnImmune: true, frenzyLowHp: true },
    solar_swarm:  { name: 'Nucleo Corona',       hp: 112,  spd: 58,  armor: 0.22, dmg: 20, reward: 21,  r: 15, color: '#fbbf24', shape: 'diamond', burnImmune: true, splitInto: 'solar_spark', splitCount: 3 },
    solar_spark:  { name: 'Scintilla Solare',    hp: 30,   spd: 110, armor: 0.00, dmg: 9,  reward: 5,   r: 8,  color: '#fef08a', shape: 'circle', burnImmune: true },
    solar_guard:  { name: 'Guardiano Plasma',    hp: 255,  spd: 32,  armor: 0.56, dmg: 38, reward: 30,  r: 19, color: '#f97316', shape: 'hex', shieldRatio: 0.55, burnImmune: true },
    boss_solar:   { name: 'Ipernova',            hp: 1480, spd: 25,  armor: 0.52, dmg: 105, reward: 220, r: 32, color: '#facc15', shape: 'oct', boss: true, shieldRatio: 0.60, burnImmune: true, explodeOnDeath: 45 },

    // Zona 9: Foresta Antica
    briar_stalker: { name: 'Predatore Rovo',     hp: 108,  spd: 88,  armor: 0.16, dmg: 22, reward: 20,  r: 12, color: '#22c55e', shape: 'tri', regenPct: 0.018 },
    spore_drifter: { name: 'Spora Madre',        hp: 126,  spd: 54,  armor: 0.20, dmg: 20, reward: 22,  r: 15, color: '#84cc16', shape: 'diamond', splitInto: 'spore_mite', splitCount: 3 },
    spore_mite:    { name: 'Micro-Spora',        hp: 34,   spd: 105, armor: 0.00, dmg: 10, reward: 6,   r: 8,  color: '#bef264', shape: 'circle' },
    treant_guard:  { name: 'Colosso Silvano',    hp: 295,  spd: 29,  armor: 0.52, dmg: 40, reward: 33,  r: 20, color: '#15803d', shape: 'hex', regenPct: 0.032 },
    bloom_healer:  { name: 'Ninfa Curatrice',    hp: 118,  spd: 56,  armor: 0.18, dmg: 18, reward: 24,  r: 13, color: '#4ade80', shape: 'circle', healAura: 0.10, healRange: 120 },
    boss_forest:   { name: 'Guardiano Silvano',  hp: 1740, spd: 24,  armor: 0.48, dmg: 112, reward: 250, r: 32, color: '#16a34a', shape: 'oct', boss: true, regenPct: 0.022, slowResist: 0.40 },

    // Zona 10: Rovine del Deserto d'Oro
    anubis_blade:  { name: 'Lama di Anubi',      hp: 92,   spd: 116, armor: 0.14, dmg: 24, reward: 22,  r: 12, color: '#eab308', shape: 'tri', dashBurst: true },
    scarab_swarm:  { name: 'Reliquiario Scarab.', hp: 138, spd: 56,  armor: 0.28, dmg: 22, reward: 24,  r: 15, color: '#ca8a04', shape: 'diamond', splitInto: 'gold_beetle', splitCount: 3 },
    gold_beetle:   { name: 'Scarabeo d\'Oro',    hp: 38,   spd: 112, armor: 0.10, dmg: 11, reward: 7,   r: 8,  color: '#fde047', shape: 'circle' },
    sand_golem:    { name: 'Guardiano Obelisco', hp: 330,  spd: 30,  armor: 0.58, dmg: 44, reward: 36,  r: 20, color: '#d97706', shape: 'hex', shieldRatio: 0.45 },
    sun_priest:    { name: 'Sacerdote Solare',   hp: 132,  spd: 54,  armor: 0.22, dmg: 22, reward: 26,  r: 14, color: '#fbbf24', shape: 'circle', shieldRatio: 0.55, healAura: 0.10, healRange: 125 },
    boss_pharaoh:  { name: 'Faraone Eterno',     hp: 2050, spd: 25,  armor: 0.54, dmg: 122, reward: 280, r: 33, color: '#f59e0b', shape: 'oct', boss: true, shieldRatio: 0.65, magicResist: 0.35 },

    // Zona 11: Abisso Cyber-Arcano
    abyss_crawler: { name: 'Strisciante Abisso', hp: 142,  spd: 76,  armor: 0.26, dmg: 26, reward: 25,  r: 14, color: '#8b5cf6', shape: 'diamond', shieldRatio: 0.45 },
    glitch_phantom:{ name: 'Spettro Glitch',     hp: 96,   spd: 122, armor: 0.14, dmg: 25, reward: 24,  r: 11, color: '#22d3ee', shape: 'tri', dashBurst: true, shieldRatio: 0.45, slowResist: 0.55 },
    dread_core:    { name: 'Nucleo Terrore',     hp: 375,  spd: 31,  armor: 0.58, dmg: 48, reward: 40,  r: 20, color: '#6d28d9', shape: 'hex', magicResist: 0.55, shieldRatio: 0.40 },
    nexus_weaver:  { name: 'Tessitore Nexus',    hp: 152,  spd: 64,  armor: 0.22, dmg: 26, reward: 28,  r: 14, color: '#e879f9', shape: 'diamond', shieldRatio: 0.55, frenzyLowHp: true },
    boss_abyss:    { name: 'Sovrano Abisso',     hp: 2420, spd: 25,  armor: 0.54, dmg: 135, reward: 320, r: 34, color: '#a855f7', shape: 'oct', boss: true, shieldRatio: 0.70, magicResist: 0.40, explodeOnDeath: 55 },

    // Zona 12: Santuario Celeste
    seraph_drone:  { name: 'Serafino Aereo',     hp: 165,  spd: 82,  armor: 0.28, dmg: 30, reward: 28,  r: 14, color: '#38bdf8', shape: 'diamond', shieldRatio: 0.60 },
    star_lancer:   { name: 'Lanciere Astrale',   hp: 115,  spd: 126, armor: 0.18, dmg: 28, reward: 27,  r: 12, color: '#fde047', shape: 'tri', dashBurst: true, shieldRatio: 0.50 },
    aegis_paladin: { name: 'Paladino Egida',     hp: 430,  spd: 32,  armor: 0.60, dmg: 54, reward: 46,  r: 21, color: '#22d3ee', shape: 'hex', shieldRatio: 0.65, regenPct: 0.022 },
    celestial_oracle:{ name: 'Oracolo Celeste',  hp: 178,  spd: 58,  armor: 0.26, dmg: 28, reward: 32,  r: 15, color: '#a5f3fc', shape: 'circle', shieldRatio: 0.65, healAura: 0.11, healRange: 130 },
    boss_celestial:{ name: 'Arconte Celeste',    hp: 2950, spd: 26,  armor: 0.58, dmg: 150, reward: 400, r: 36, color: '#22d3ee', shape: 'oct', boss: true, shieldRatio: 0.80, regenPct: 0.018, slowResist: 0.50 }
};

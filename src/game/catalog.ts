import { BuildingDef, BuildingType, ResourceId, VictoryGoals } from './types';

export const RESOURCE_META: Record<
  ResourceId,
  { label: string; color: string; short: string; isConstruction?: boolean }
> = {
  wood: { label: 'Madera', color: '#8d5b34', short: 'MAD', isConstruction: true },
  stone: { label: 'Piedra', color: '#8e9296', short: 'PIE', isConstruction: true },
  wheat: { label: 'Trigo', color: '#d8ab3a', short: 'TRI' },
  flour: { label: 'Harina', color: '#ede3c8', short: 'HAR' },
  bread: { label: 'Pan', color: '#c97b38', short: 'PAN' },
  grapes: { label: 'Uva', color: '#7d3a68', short: 'UVA' },
  wine: { label: 'Vino', color: '#9c223c', short: 'VIN' },
  clay: { label: 'Arcilla', color: '#b85c3a', short: 'ARC' },
  pottery: { label: 'Cerámica', color: '#c86a41', short: 'CER' },
};

export const RESOURCE_ORDER: ResourceId[] = [
  'wood',
  'stone',
  'wheat',
  'flour',
  'bread',
  'grapes',
  'wine',
  'clay',
  'pottery',
];

export const FAVOR_START = 30;
export const FAVOR_MAX = 100;
export const FAVOR_REWARD = 10;
export const FAVOR_FAIL_PENALTY = 15;
export const FAVOR_REJECT_PENALTY = 5;
/** Favor needed for the Arch and for the Senate's laurel. */
export const FAVOR_ARCH = 50;
export const FAVOR_HONOUR = 75;
export const FAVOR_DISGRACE = 10;
/** Share of taxes gained at FAVOR_HONOUR or lost below FAVOR_DISGRACE. */
export const FAVOR_TAX_CHANGE = 0.1;
export const REQUEST_SECONDS = 300;
export const REQUEST_COOLDOWN_SECONDS = 180;
export const FIRST_REQUEST_DELAY_SECONDS = 10;
export const REQUEST_OPTIONS: Partial<Record<ResourceId, { amount: number; reward: number }>> = {
  wood: { amount: 30, reward: 120 },
  stone: { amount: 20, reward: 120 },
  bread: { amount: 30, reward: 150 },
  wine: { amount: 20, reward: 180 },
  pottery: { amount: 20, reward: 180 },
};

export const WHEAT_HARVESTS_PER_SOWING = 15;
/** Wheat the last harvest of a sowing keeps back as seed for the next one. */
export const WHEAT_SEED_KEPT = 1;

export const VICTORY_GOALS: VictoryGoals = {
  targetPopulation: 150,
  targetCives: 60,
  requiresForum: true,
  requiresPositiveIncome: true,
  targetFavor: FAVOR_ARCH,
};

export const BUILDINGS: Record<BuildingType, BuildingDef> = {
  road: {
    type: 'road',
    name: 'Calzada',
    latinSubtitle: 'Via Strata',
    category: 'logistics',
    size: 1,
    costDenarii: 4,
    costWood: 0,
    costStone: 0,
    upkeepPerMin: 0,
    needsRoad: false,
    description: 'Ruta pavimentada indispensable para que circulen las carretas.',
    hotkey: '1',
  },
  horreum: {
    type: 'horreum',
    name: 'Horreum',
    latinSubtitle: 'Almacén Imperial',
    category: 'logistics',
    size: 2,
    costDenarii: 80,
    costWood: 8,
    costStone: 4,
    upkeepPerMin: 6,
    serviceRadius: 12,
    needsRoad: true,
    description: 'Centraliza bienes y despacha carretas hacia talleres y mercados.',
    hotkey: '2',
  },
  market: {
    type: 'market',
    name: 'Mercado',
    latinSubtitle: 'Macellum',
    category: 'logistics',
    size: 2,
    costDenarii: 90,
    costWood: 8,
    costStone: 4,
    upkeepPerMin: 6,
    serviceRadius: 8,
    needsRoad: true,
    description: 'Distribuye Pan, Vino y Cerámica a todas las viviendas en su radio.',
    hotkey: '3',
  },
  port: {
    type: 'port',
    name: 'Puerto',
    latinSubtitle: 'Portus',
    category: 'logistics',
    size: 1,
    costDenarii: 120,
    costWood: 10,
    costStone: 6,
    upkeepPerMin: 4,
    requiresWater: true,
    needsRoad: true,
    description: 'Desde aquí zarpan los encargos del Emperador. Debe construirse tocando el agua.',
  },
  house_liberti: {
    type: 'house_liberti',
    name: 'Casa Plebeya',
    latinSubtitle: 'Casa Liberti',
    category: 'civic',
    size: 1,
    costDenarii: 15,
    costWood: 2,
    costStone: 0,
    upkeepPerMin: 0,
    isHousing: true,
    tier: 'liberti',
    maxResidents: 8,
    taxPerMin: 7,
    needsRoad: true,
    description: 'Hogar de Liberti. Requiere calzada, Fuente y Pan del Mercado.',
    hotkey: '4',
  },
  house_cives: {
    type: 'house_cives',
    name: 'Insula Romana',
    latinSubtitle: 'Domus Cives',
    category: 'civic',
    size: 1,
    costDenarii: 35,
    costWood: 3,
    costStone: 3,
    upkeepPerMin: 0,
    isHousing: true,
    tier: 'cives',
    maxResidents: 16,
    taxPerMin: 20,
    needsRoad: true,
    description: 'Residencia de Cives. Requiere además Vino, Cerámica y Templo/Foro.',
  },
  fountain: {
    type: 'fountain',
    name: 'Fuente',
    latinSubtitle: 'Fons Aquae',
    category: 'civic',
    size: 1,
    costDenarii: 30,
    costWood: 1,
    costStone: 2,
    upkeepPerMin: 2,
    serviceRadius: 6,
    needsRoad: true,
    description: 'Provee agua limpia a las viviendas cercanas.',
    hotkey: '5',
  },
  temple: {
    type: 'temple',
    name: 'Templo',
    latinSubtitle: 'Templum',
    category: 'civic',
    size: 2,
    costDenarii: 130,
    costWood: 6,
    costStone: 10,
    upkeepPerMin: 10,
    serviceRadius: 9,
    needsRoad: true,
    description: 'Culto cívico indispensable para sostener ciudadanos Cives.',
    hotkey: '6',
  },
  forum: {
    type: 'forum',
    name: 'Foro Romano',
    latinSubtitle: 'Forum Civitatis',
    category: 'civic',
    size: 2,
    costDenarii: 240,
    costWood: 10,
    costStone: 18,
    upkeepPerMin: 14,
    serviceRadius: 11,
    needsRoad: true,
    description: 'Corazón cívico de la ciudad. Requisito clave del Senado.',
    hotkey: '7',
  },
  watchtower: {
    type: 'watchtower',
    name: 'Torre de Vigía',
    latinSubtitle: 'Turris Speculatoria',
    category: 'civic',
    size: 1,
    costDenarii: 80,
    costWood: 5,
    costStone: 7,
    upkeepPerMin: 4,
    revealRadius: 8,
    needsRoad: true,
    description:
      'Otea el horizonte y despeja la niebla en un radio amplio. Abre calzadas hacia yacimientos lejanos.',
  },
  fire_station: {
    type: 'fire_station',
    name: 'Cuartel de Bomberos',
    latinSubtitle: 'Statio Vigilum',
    category: 'civic',
    size: 1,
    costDenarii: 90,
    costWood: 4,
    costStone: 6,
    upkeepPerMin: 6,
    serviceRadius: 8,
    needsRoad: true,
    description:
      'Los Vigiles apagan solos los incendios cercanos por menos denarios que una brigada manual.',
  },
  triumphal_arch: {
    type: 'triumphal_arch',
    name: 'Arco de Triunfo',
    latinSubtitle: 'Arcus Triumphalis',
    category: 'civic',
    size: 1,
    costDenarii: 150,
    costWood: 6,
    costStone: 12,
    upkeepPerMin: 4,
    requiresFavor: FAVOR_ARCH,
    needsRoad: true,
    description: 'Celebra el favor del Emperador y embellece el vecindario. Requiere 50 de favor.',
  },
  wheat_farm: {
    type: 'wheat_farm',
    name: 'Granja de Trigo',
    latinSubtitle: 'Villa Frumentaria',
    category: 'food',
    size: 1,
    costDenarii: 35,
    costWood: 3,
    costStone: 0,
    upkeepPerMin: 4,
    requiredTerrain: 'fertile',
    produces: 'wheat',
    workerNeed: 2,
    cycleSeconds: 7,
    batchOutput: 2,
    needsRoad: true,
    description:
      'Siembra Trigo sobre tierra fértil: cada siembra rinde varias cosechas y luego el campo queda en barbecho.',
    hotkey: '8',
  },
  mill: {
    type: 'mill',
    name: 'Molino',
    latinSubtitle: 'Pistrinum',
    category: 'food',
    size: 1,
    costDenarii: 50,
    costWood: 4,
    costStone: 2,
    upkeepPerMin: 6,
    consumes: 'wheat',
    produces: 'flour',
    workerNeed: 2,
    cycleSeconds: 6,
    batchOutput: 1,
    needsRoad: true,
    description: 'Muele Trigo en Harina y despacha carretas hacia la Panadería.',
    hotkey: '9',
  },
  bakery: {
    type: 'bakery',
    name: 'Panadería',
    latinSubtitle: 'Furnus Panis',
    category: 'food',
    size: 1,
    costDenarii: 65,
    costWood: 4,
    costStone: 2,
    upkeepPerMin: 7,
    consumes: 'flour',
    produces: 'bread',
    workerNeed: 2,
    cycleSeconds: 6,
    batchOutput: 2,
    needsRoad: true,
    description: 'Hornea Pan desde Harina para abastecer el Horreum y Mercados.',
    hotkey: '0',
  },
  vineyard: {
    type: 'vineyard',
    name: 'Viñedo',
    latinSubtitle: 'Vinea',
    category: 'food',
    size: 1,
    costDenarii: 55,
    costWood: 3,
    costStone: 0,
    upkeepPerMin: 5,
    requiredTerrain: 'fertile',
    produces: 'grapes',
    workerNeed: 2,
    cycleSeconds: 8,
    batchOutput: 1,
    needsRoad: true,
    description: 'Cultiva Uva en tierra fértil para producir Vino.',
  },
  winery: {
    type: 'winery',
    name: 'Lagar',
    latinSubtitle: 'Torcularium',
    category: 'food',
    size: 1,
    costDenarii: 85,
    costWood: 5,
    costStone: 3,
    upkeepPerMin: 9,
    consumes: 'grapes',
    produces: 'wine',
    workerNeed: 2,
    cycleSeconds: 7,
    batchOutput: 2,
    needsRoad: true,
    description: 'Prensa Uva para elaborar Vino exigido por los Cives.',
  },
  woodcutter: {
    type: 'woodcutter',
    name: 'Leñador',
    latinSubtitle: 'Lignarius',
    category: 'industry',
    size: 1,
    costDenarii: 30,
    costWood: 1,
    costStone: 0,
    upkeepPerMin: 4,
    requiredTerrain: 'forest',
    produces: 'wood',
    workerNeed: 2,
    cycleSeconds: 6,
    batchOutput: 1,
    needsRoad: true,
    description:
      'Tala Madera de un bosque finito. Cuando se agota, el bosque desaparece y hay que buscar otro.',
  },
  stone_quarry: {
    type: 'stone_quarry',
    name: 'Cantera',
    latinSubtitle: 'Lapicidina',
    category: 'industry',
    size: 1,
    costDenarii: 50,
    costWood: 4,
    costStone: 0,
    upkeepPerMin: 6,
    requiredTerrain: 'stone',
    produces: 'stone',
    workerNeed: 2,
    cycleSeconds: 8,
    batchOutput: 1,
    needsRoad: true,
    description:
      'Extrae Piedra de un yacimiento finito. Cuando se agota, el filón se convierte en terreno baldío.',
  },
  clay_pit: {
    type: 'clay_pit',
    name: 'Pozo de Arcilla',
    latinSubtitle: 'Figlina Argilla',
    category: 'industry',
    size: 1,
    costDenarii: 45,
    costWood: 3,
    costStone: 0,
    upkeepPerMin: 5,
    requiredTerrain: 'clay',
    produces: 'clay',
    workerNeed: 2,
    cycleSeconds: 7,
    batchOutput: 1,
    needsRoad: true,
    description:
      'Extrae Arcilla de un depósito finito. Cuando se agota, la veta queda agotada para siempre.',
  },
  pottery: {
    type: 'pottery',
    name: 'Alfarería',
    latinSubtitle: 'Figlina',
    category: 'industry',
    size: 1,
    costDenarii: 75,
    costWood: 4,
    costStone: 3,
    upkeepPerMin: 8,
    consumes: 'clay',
    produces: 'pottery',
    workerNeed: 2,
    cycleSeconds: 7,
    batchOutput: 2,
    needsRoad: true,
    description: 'Cuece ánforas y Cerámica demandadas por los Cives.',
  },
};

export const BUILD_MENU_GROUPS: Array<{
  category: BuildingDef['category'];
  label: string;
  items: BuildingType[];
}> = [
  {
    category: 'logistics',
    label: 'Vías y Logística',
    items: ['road', 'horreum', 'market', 'port'],
  },
  {
    category: 'civic',
    label: 'Vivienda y Civismo',
    items: ['house_liberti', 'fountain', 'temple', 'forum', 'watchtower', 'fire_station', 'triumphal_arch'],
  },
  {
    category: 'food',
    label: 'Alimentos y Vino',
    items: ['wheat_farm', 'mill', 'bakery', 'vineyard', 'winery'],
  },
  {
    category: 'industry',
    label: 'Obra y Talleres',
    items: ['woodcutter', 'stone_quarry', 'clay_pit', 'pottery'],
  },
];

export const EXTRACTION_TYPES = new Set<BuildingType>(['woodcutter', 'stone_quarry', 'clay_pit']);

export interface NeighborEffect {
  radius: number;
  /** Ambience points given to houses within the radius. */
  ambience: number;
  /** Buildings within the radius are twice as likely to be the one that catches fire. */
  fireRisk?: boolean;
}

export const NEIGHBOR_EFFECTS: Partial<Record<BuildingType, NeighborEffect>> = {
  forum: { radius: 5, ambience: 3 },
  temple: { radius: 5, ambience: 2 },
  triumphal_arch: { radius: 4, ambience: 3 },
  fountain: { radius: 3, ambience: 1 },
  market: { radius: 3, ambience: 1 },
  vineyard: { radius: 3, ambience: 1 },
  bakery: { radius: 3, ambience: 1, fireRisk: true },
  mill: { radius: 3, ambience: -1 },
  winery: { radius: 3, ambience: -1 },
  woodcutter: { radius: 3, ambience: -1 },
  clay_pit: { radius: 3, ambience: -1 },
  stone_quarry: { radius: 4, ambience: -2 },
  pottery: { radius: 4, ambience: -2, fireRisk: true },
};

/** Distance at which standing trees or water give a house one ambience point. */
export const TERRAIN_AMBIENCE_RADIUS = 3;
/** Share of house taxes won or lost per ambience point, up to AMBIENCE_LIMIT points. */
export const AMBIENCE_TAX_STEP = 0.1;
export const AMBIENCE_LIMIT = 4;
export const WORKSHOP_BONUS_PER_HOUSE = 0.1;
export const WORKSHOP_BONUS_MAX = 0.3;

export const ALERT_HINTS: Record<string, string> = {
  on_fire: 'Extingue el incendio desde el inspector o el edificio quedará destruido. Un Cuartel de Bomberos cercano lo apaga solo.',
  no_road: 'Prolonga una calzada hasta la puerta del edificio.',
  no_input: 'Lleva la materia prima al taller con carretas desde el Horreum.',
  output_full: 'Conecta el edificio a un Horreum o a su siguiente taller.',
  no_warehouse: 'Construye un Horreum conectado para almacenar la producción.',
  no_water: 'Construye una Fuente a menos de 6 casillas de la vivienda.',
  no_market: 'Construye un Mercado a menos de 8 casillas de la vivienda.',
  no_bread: 'Sin Pan la población empieza a morir. Abastece el Mercado desde la Panadería.',
  no_wine: 'El Mercado necesita Vino y no queda en el Horreum.',
  no_pottery: 'El Mercado necesita Cerámica y no queda en el Horreum.',
  no_temple: 'Construye un Templo o un Foro cerca de la Insula.',
  depleted: 'Yacimiento agotado: busca otro bosque, cantera o veta y prolonga la calzada.',
  needs_seed: 'Campo en barbecho: siémbralo de nuevo desde el inspector. La granja guarda su propia semilla.',
};

export const ALERT_LABELS: Record<string, string> = {
  on_fire: '¡Edificio en llamas!',
  no_road: 'Sin conexión a calzada',
  no_input: 'Falta materia prima',
  output_full: 'Almacén interno lleno',
  no_warehouse: 'Sin Horreum conectado',
  no_water: 'Falta Fuente de agua',
  no_market: 'Falta Mercado cercano',
  no_bread: 'Falta Pan en Mercado',
  no_wine: 'Falta Vino en Mercado',
  no_pottery: 'Falta Cerámica en Mercado',
  no_temple: 'Falta Templo o Foro cercano',
  depleted: 'Yacimiento agotado',
  needs_seed: 'Campo en barbecho',
};

// A full starter map has 42 × 42 tiles. Larger imports use the same entity budget.
export const MAX_BUILDINGS = 42 * 42;

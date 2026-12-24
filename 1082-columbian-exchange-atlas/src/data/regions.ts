import { RegionConfig, RegionId, Vec2 } from '../types';

/**
 * Vector continent polygons in normalized hemisphere coordinates:
 * x, y in [-1, 1] relative to the center of each circular hemisphere globe.
 */
export interface ContinentShape {
  id: string;
  hemisphere: 'west' | 'east';
  regionId?: RegionId;
  fill: string;
  points: Vec2[];
}

export const CONTINENT_SHAPES: ContinentShape[] = [
  // === WESTERN HEMISPHERE (Americas) ===
  // Northern Canada / Arctic landmass (non-interactive backdrop land)
  {
    id: 'arctic_na',
    hemisphere: 'west',
    fill: '#C4CFA8',
    points: [
      { x: -0.66, y: -0.58 },
      { x: -0.42, y: -0.74 },
      { x: -0.10, y: -0.78 },
      { x: 0.22, y: -0.72 },
      { x: 0.34, y: -0.56 },
      { x: 0.16, y: -0.44 },
      { x: -0.25, y: -0.42 },
      { x: -0.58, y: -0.46 },
    ],
  },
  // Eastern & Plains North America
  {
    id: 'north_america_poly',
    hemisphere: 'west',
    regionId: 'north_america',
    fill: '#8FB378',
    points: [
      { x: -0.56, y: -0.46 },
      { x: 0.16, y: -0.46 },
      { x: 0.34, y: -0.34 },
      { x: 0.24, y: -0.16 },
      { x: 0.08, y: -0.06 },
      { x: 0.02, y: 0.04 },
      { x: -0.12, y: -0.04 },
      { x: -0.34, y: -0.06 },
      { x: -0.50, y: -0.22 },
    ],
  },
  // Mesoamerica & Central Land Bridge
  {
    id: 'mesoamerica_poly',
    hemisphere: 'west',
    regionId: 'mesoamerica',
    fill: '#C29A52',
    points: [
      { x: -0.36, y: -0.06 },
      { x: -0.10, y: -0.04 },
      { x: -0.02, y: 0.08 },
      { x: 0.06, y: 0.18 },
      { x: -0.06, y: 0.22 },
      { x: -0.22, y: 0.12 },
    ],
  },
  // Caribbean Islands (visual cluster for Mesoamerica)
  {
    id: 'caribbean_poly',
    hemisphere: 'west',
    regionId: 'mesoamerica',
    fill: '#C29A52',
    points: [
      { x: 0.06, y: 0.04 },
      { x: 0.22, y: 0.06 },
      { x: 0.26, y: 0.12 },
      { x: 0.12, y: 0.12 },
    ],
  },
  // Andes & South America
  {
    id: 'andes_poly',
    hemisphere: 'west',
    regionId: 'andes',
    fill: '#6E9B6D',
    points: [
      { x: 0.02, y: 0.18 },
      { x: 0.28, y: 0.20 },
      { x: 0.50, y: 0.34 },
      { x: 0.44, y: 0.52 },
      { x: 0.24, y: 0.68 },
      { x: 0.10, y: 0.80 },
      { x: -0.02, y: 0.66 },
      { x: -0.10, y: 0.44 },
      { x: -0.08, y: 0.26 },
    ],
  },

  // === EASTERN HEMISPHERE (Afro-Eurasia & Oceania) ===
  // Western Europe & Mediterranean
  {
    id: 'europe_poly',
    hemisphere: 'east',
    regionId: 'europe',
    fill: '#7E9E72',
    points: [
      { x: -0.68, y: -0.38 },
      { x: -0.54, y: -0.60 },
      { x: -0.28, y: -0.68 },
      { x: -0.12, y: -0.52 },
      { x: -0.18, y: -0.32 },
      { x: -0.32, y: -0.26 },
      { x: -0.44, y: -0.30 },
      { x: -0.58, y: -0.24 },
      { x: -0.70, y: -0.28 },
    ],
  },
  // British Isles / Ireland
  {
    id: 'ireland_britain_poly',
    hemisphere: 'east',
    regionId: 'europe',
    fill: '#7E9E72',
    points: [
      { x: -0.76, y: -0.50 },
      { x: -0.66, y: -0.54 },
      { x: -0.64, y: -0.44 },
      { x: -0.74, y: -0.42 },
    ],
  },
  // Northern Eurasia Steppe (backdrop land)
  {
    id: 'northern_eurasia',
    hemisphere: 'east',
    fill: '#C4C8A5',
    points: [
      { x: -0.26, y: -0.68 },
      { x: 0.16, y: -0.74 },
      { x: 0.58, y: -0.62 },
      { x: 0.68, y: -0.42 },
      { x: 0.28, y: -0.36 },
      { x: -0.16, y: -0.34 },
    ],
  },
  // West & Central Africa (plus Sahara/Southern Africa)
  {
    id: 'west_africa_poly',
    hemisphere: 'east',
    regionId: 'west_africa',
    fill: '#C79B59',
    points: [
      { x: -0.66, y: -0.18 },
      { x: -0.36, y: -0.20 },
      { x: -0.16, y: -0.12 },
      { x: -0.06, y: 0.08 },
      { x: -0.18, y: 0.36 },
      { x: -0.28, y: 0.62 },
      { x: -0.42, y: 0.56 },
      { x: -0.48, y: 0.28 },
      { x: -0.66, y: 0.12 },
      { x: -0.74, y: -0.04 },
    ],
  },
  // Arabian Peninsula / Southwest Asia connector
  {
    id: 'sw_asia',
    hemisphere: 'east',
    fill: '#CEB482',
    points: [
      { x: -0.18, y: -0.32 },
      { x: 0.04, y: -0.34 },
      { x: 0.12, y: -0.16 },
      { x: -0.04, y: -0.06 },
      { x: -0.16, y: -0.14 },
    ],
  },
  // East Asia (Ming China, Korea, Japan)
  {
    id: 'east_asia_poly',
    hemisphere: 'east',
    regionId: 'east_asia',
    fill: '#7FA385',
    points: [
      { x: 0.20, y: -0.40 },
      { x: 0.62, y: -0.42 },
      { x: 0.74, y: -0.22 },
      { x: 0.66, y: -0.02 },
      { x: 0.44, y: 0.02 },
      { x: 0.24, y: -0.14 },
    ],
  },
  // Japan Archipelago
  {
    id: 'japan_poly',
    hemisphere: 'east',
    regionId: 'east_asia',
    fill: '#7FA385',
    points: [
      { x: 0.78, y: -0.30 },
      { x: 0.84, y: -0.26 },
      { x: 0.80, y: -0.14 },
      { x: 0.74, y: -0.18 },
    ],
  },
  // South & Southeast Asia (India, Thailand, Maritime SE Asia)
  {
    id: 'south_se_asia_poly',
    hemisphere: 'east',
    regionId: 'south_se_asia',
    fill: '#89A86A',
    points: [
      { x: 0.08, y: -0.20 },
      { x: 0.28, y: -0.14 },
      { x: 0.48, y: 0.00 },
      { x: 0.56, y: 0.18 },
      { x: 0.42, y: 0.24 },
      { x: 0.28, y: 0.12 },
      { x: 0.18, y: 0.20 },
      { x: 0.08, y: 0.02 },
    ],
  },
  // Spice Islands & Australia/Oceania
  {
    id: 'oceania_poly',
    hemisphere: 'east',
    regionId: 'south_se_asia',
    fill: '#B6A36D',
    points: [
      { x: 0.42, y: 0.36 },
      { x: 0.66, y: 0.36 },
      { x: 0.72, y: 0.54 },
      { x: 0.56, y: 0.64 },
      { x: 0.38, y: 0.54 },
    ],
  },
];

export const REGIONS: Record<RegionId, RegionConfig> = {
  north_america: {
    id: 'north_america',
    name: 'Eastern North America',
    shortName: 'N. America',
    hemisphere: 'west',
    anchor: { x: -0.16, y: -0.24 },
    baseColor: '#8FB378',
    borderColor: '#4E6B3E',
    initialPopM: 6,
    initialCalories: 100,
    nativeItems: ['maize'],
    initiallyUnlocked: false,
    climateNote: 'Temperate woodlands and vast grasslands; transformed by Old-World horses and grains.',
  },
  mesoamerica: {
    id: 'mesoamerica',
    name: 'Mesoamerica & Caribbean',
    shortName: 'Mesoamerica',
    hemisphere: 'west',
    anchor: { x: -0.12, y: 0.06 },
    baseColor: '#C29A52',
    borderColor: '#7A5B25',
    initialPopM: 25,
    initialCalories: 104,
    nativeItems: ['maize', 'tomatoes', 'chili_peppers', 'cacao'],
    initiallyUnlocked: true,
    climateNote: 'Cradle of maize, tomatoes, chilies, and cacao; first point of 1492 transatlantic contact.',
  },
  andes: {
    id: 'andes',
    name: 'Andes & South America',
    shortName: 'Andes',
    hemisphere: 'west',
    anchor: { x: 0.16, y: 0.42 },
    baseColor: '#6E9B6D',
    borderColor: '#3B5E3B',
    initialPopM: 24,
    initialCalories: 105,
    nativeItems: ['potatoes', 'cassava', 'silver'],
    initiallyUnlocked: true,
    climateNote: 'High-altitude terraced farms home to potatoes, Amazonian cassava, and Potosi silver.',
  },
  europe: {
    id: 'europe',
    name: 'Western Europe',
    shortName: 'W. Europe',
    hemisphere: 'east',
    anchor: { x: -0.46, y: -0.42 },
    baseColor: '#7E9E72',
    borderColor: '#445E3B',
    initialPopM: 68,
    initialCalories: 96,
    nativeItems: ['wheat', 'horses', 'cattle'],
    initiallyUnlocked: true,
    climateNote: 'Cool Atlantic & Mediterranean climates; eager for high-calorie crops to end frequent famines.',
  },
  west_africa: {
    id: 'west_africa',
    name: 'West & Central Africa',
    shortName: 'W. Africa',
    hemisphere: 'east',
    anchor: { x: -0.44, y: 0.06 },
    baseColor: '#C79B59',
    borderColor: '#7E5A24',
    initialPopM: 52,
    initialCalories: 98,
    nativeItems: ['sugar'],
    initiallyUnlocked: false,
    climateNote: 'Tropical savannas and forest kingdoms where drought-hardy cassava and maize reshaped diets.',
  },
  south_se_asia: {
    id: 'south_se_asia',
    name: 'South & Southeast Asia',
    shortName: 'S & SE Asia',
    hemisphere: 'east',
    anchor: { x: 0.34, y: 0.08 },
    baseColor: '#89A86A',
    borderColor: '#4A6334',
    initialPopM: 128,
    initialCalories: 102,
    nativeItems: ['sugar'],
    initiallyUnlocked: false,
    climateNote: 'Monsoon spice hubs from India to Thailand; chili peppers revolutionized regional cuisines.',
  },
  east_asia: {
    id: 'east_asia',
    name: 'East Asia',
    shortName: 'East Asia',
    hemisphere: 'east',
    anchor: { x: 0.48, y: -0.22 },
    baseColor: '#7FA385',
    borderColor: '#406046',
    initialPopM: 135,
    initialCalories: 103,
    nativeItems: [],
    initiallyUnlocked: false,
    climateNote: 'Ming China and neighbors; New-World maize, sweet potatoes, and Andean silver fueled a huge boom.',
  },
};

export const REGION_ORDER: RegionId[] = [
  'mesoamerica',
  'andes',
  'north_america',
  'europe',
  'west_africa',
  'south_se_asia',
  'east_asia',
];

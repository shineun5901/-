const base='/assets';
export const assets={
  backgrounds:{ village:`${base}/backgrounds/village/silent-corner-village.png`, bakery:`${base}/backgrounds/bakery/locked-parlor.png`, tower:`${base}/backgrounds/tower/clock-tower.png`, library:`${base}/backgrounds/expansion/library.png`, station:`${base}/backgrounds/expansion/station.png`, forest:`${base}/backgrounds/expansion/forest.png` },
  characters:{ sheet:`${base}/characters/chapter01/witness-lineup.png` },
  fallback:`${base}/ui/fallback.svg`
} as const;

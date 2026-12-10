// This morning's tide table. You do not need to change this file.
const tides = {
  saltreach: { name: 'Saltreach Head', high: '06:42' },
  greymouth: { name: 'Greywater Mouth', high: '07:15' },
}

export function highWater(id) {
  const tide = tides[id]
  if (tide === undefined) return `No tide table for ${id}`
  return `High water at ${tide.name}: ${tide.high}`
}

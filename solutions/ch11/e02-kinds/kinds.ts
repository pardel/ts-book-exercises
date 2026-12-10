// 11.2 The kinds of landmark: a reference solution.

export const kinds = ['peak', 'pass', 'lake', 'river', 'settlement', 'coast', 'forest'] as const

/** One of the names in `kinds`: 'peak' | 'pass' | 'lake' | … */
export type Kind = (typeof kinds)[number]

/** Is this a kind of landmark that the Ironfell party surveys? */
export function isHighGround(kind: Kind): boolean {
  return kind === 'peak' || kind === 'pass'
}

/** The legend in the corner of every sheet. */
export function legend(): string {
  return kinds.join(', ')
}

export const corrin = { name: 'Mount Corrin', kind: 'peak', elevation: 2914 } as const

export const corrinIsHighGround = isHighGround(corrin.kind)

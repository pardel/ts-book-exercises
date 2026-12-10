// Two kinds of terrain. You do not need to change this file.

export interface Peak {
  kind: 'peak'
  name: string
  /** Metres above sea level. */
  elevation: number
}

export interface Lake {
  kind: 'lake'
  name: string
  /** Square kilometres. */
  area: number
}

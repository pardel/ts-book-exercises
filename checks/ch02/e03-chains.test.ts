import { inspect } from 'node:util'
import { test } from 'vitest'
import { exported, load, mark } from '../support/survey.ts'

const dir = 'exercises/ch02/e03-chains'

const show = (value: unknown) => inspect(value, { depth: 6, breakLength: Infinity })

test('2.3 chainsToMetres returns metres as a number with one decimal place', async () => {
  const chainsToMetres = exported(await load(dir, 'chains.js'), 'chainsToMetres', 'chains.js')
  const cases: Array<[number, number]> = [
    [1, 20.1],
    [80, 1609.3],
    [12.5, 251.5],
    [282, 5672.9],
    [0, 0],
  ]
  for (const [chains, want] of cases) {
    const got = chainsToMetres(chains)
    mark(
      typeof got !== 'string',
      `chainsToMetres(${chains}) returns the text ${show(got)}, not a number. toFixed returns a string, and adding two strings joins them: convert it back with Number(), or round with Math.round.`,
    )
    mark(typeof got === 'number', `chainsToMetres(${chains}) should return a number, and it returns ${show(got)}.`)
    mark(got === want, `chainsToMetres(${chains}) should return ${want}, and it returns ${show(got)}. A chain is 20.1168 m, and the result is rounded to one decimal place.`)
  }
  const sum = chainsToMetres(1) + chainsToMetres(1)
  mark(sum === 40.2, `Two legs of one chain should add up to 40.2 m, and chainsToMetres(1) + chainsToMetres(1) is ${show(sum)}.`)
})

test('2.3 milesAndChains splits chains into whole miles and the rest', async () => {
  const milesAndChains = exported(await load(dir, 'chains.js'), 'milesAndChains', 'chains.js')
  const cases: Array<[number, string]> = [
    [282, '3 mi 42 ch'],
    [80, '1 mi 0 ch'],
    [79, '0 mi 79 ch'],
    [0, '0 mi 0 ch'],
    [1000, '12 mi 40 ch'],
  ]
  for (const [chains, want] of cases) {
    const got = milesAndChains(chains)
    mark(typeof got === 'string', `milesAndChains(${chains}) should return a string, and it returned ${show(got)}.`)
    mark(
      !/\d\.\d/.test(got),
      `milesAndChains(${chains}) returns ${show(got)}: the miles should be a whole number. In JavaScript ${chains} / 80 is ${chains / 80}, with its fraction. Math.floor drops the fraction, and % gives the chains left over.`,
    )
    mark(got === want, `milesAndChains(${chains}) should return ${show(want)}, and it returns ${show(got)}.`)
  }
})

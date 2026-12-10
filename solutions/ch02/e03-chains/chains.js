// 2.3 Chains: a reference solution.

const METRES_PER_CHAIN = 20.1168
const CHAINS_PER_MILE = 80

export function chainsToMetres(chains) {
  // Math.round rounds to a whole number, so move the decimal point one
  // place right, round, and move it back. The result is still a number.
  return Math.round(chains * METRES_PER_CHAIN * 10) / 10
}

export function milesAndChains(chains) {
  // 282 / 80 is 3.525: there is no integer division. Math.floor drops the
  // fraction, and % gives what is left over.
  const miles = Math.floor(chains / CHAINS_PER_MILE)
  const rest = chains % CHAINS_PER_MILE
  return `${miles} mi ${rest} ch`
}

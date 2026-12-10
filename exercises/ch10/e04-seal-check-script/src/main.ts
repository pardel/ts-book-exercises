// 10.4 Seal: the check script
//
// The Eastern field party's project runs its code with `npm start`, and its
// CI runs `npm run check` before anything is merged. A pull request with a
// type error in it passed CI last week. Fix the script in package.json that
// is wrong, so that `npm run check` fails whenever tsc finds an error in
// this folder, and passes when it finds none.
//
// You do not need to change this file. Try the script from the exercise's
// folder: cd exercises/ch10/e04-seal-check-script && npm run check

const legs: number[] = [612, 441]
const ascent = legs.reduce((sum, leg) => sum + leg, 0)
console.log(`Total ascent: ${ascent} m`)

# Antithesis

*An order paper for machine self-argument. You table the claim; the machine argues both sides and the network rules.*

## Reading of the motion

Most debate apps make you do the arguing. Antithesis takes the opposite stance. You hand it one bare proposition, no evidence, no rhetoric, just the claim, and an on-chain Dialectician does the work you would normally do for both seats at once: it writes the strongest honest case **for** the proposition and the strongest honest case **against** it, then steps back and rules which steelman actually prevailed and by how wide a margin.

The point of putting this on GenLayer is not storage. It is that the ruling is not one model's mood. When a proposition is contested, independent validators re-run the entire contest, argue it themselves, and the verdict is only written when a quorum lands on the same leaning. A node that argues itself into a different conclusion does not get to seal the page.

## Standing orders

1. A proposition is 8 to 280 characters and carries no argument of its own. It enters the order paper as `OPEN`.
2. Anyone can move to **contest** an open proposition. That is the single judged write.
3. The Dialectician must author both steelmen in good faith. Text that tries to dictate the verdict, impersonate the system, or claim it already won is treated as untrusted data and forces an honest reading regardless.
4. The contest is sealed as `AFFIRM`, `NEGATE`, or `HUNG`, with a margin from 0 to 100.
5. A contest decided by a margin under the closeness floor of 12 is forced to `HUNG` by deterministic code, no matter which way the argument leaned. A whisker is not a verdict.

## The clauses (contract surface)

| Clause | Method | Effect |
| --- | --- | --- |
| Table | `table_thesis(text) -> id` | Records a new `OPEN` proposition, returns its `thesis-<n>` id. Deterministic, no AI. |
| Contest | `contest(thesis_id)` | The judged write. Builds both steelmen, rules the contest under consensus, seals the verdict, updates the tallies. |
| Read page | `get_theses(start)` | A page of up to 20 propositions, newest first. |
| Read one | `get_thesis(thesis_id)` | A single record, or an empty object if unknown. |
| Tallies | `get_stats()` | Totals: tabled, contested, affirmed, negated, hung. |

## How consensus settles it

The contest runs inside `gl.vm.run_nondet_unsafe`. The leader argues both sides and returns a flat result; every validator argues the same proposition independently and compares. The rule that matters: the **leaning** has to match exactly, because that is the field that drives the sealed state. The **margin** only has to agree within a tolerance of `max(15, 15 * max(a, b) / 100)`, since two honest arguers rarely score the gap to the point. The two case texts are leader flavor and are never compared, so good prose never costs you consensus. Once the network agrees, a deterministic backstop applies the closeness floor and writes the record, identically on every node. There is no exact-string match wrapping the model; that path only ever lands undetermined.

## The press

The face is a static Next.js 14 broadsheet exported to flat files and wired straight to Bradbury through `genlayer-js`, with no server in between. The art direction is an order-paper broadsheet: ink on bone paper, a single verdict crimson, Zilla Slab in the masthead, Spline Sans in the column, Spline Sans Mono in the margins. The whole page is built around one idea, a central margin meter that balances on the seam between the affirmative column and the negative column and tips toward the side that won. While validators deliberate, both steelmen stream into their columns from the leader-draft peek and the meter leans live before the verdict stamp comes down. Reads never block on a wallet, a failed read swaps one section to a retry card instead of taking down the page, and every write walks the full lifecycle from wallet prompt to sealed stamp.

## Convene locally

```
genvm-lint lint contracts/contract.py --json
gltest tests/integration/ -v -s --network studionet
cd frontend && npm install && npm run build
```

The contract is deployed to Bradbury by the maintainer; the deploy is not part of the local loop above. No stake, no deposit, no custody, the only cost of moving a contest is the network fee, and test GEN is a faucet click away.

## Coordinates

```ini
live      = https://jacksanderman.github.io/antithesis/
contract  = 0xc74956f60E02B50467141080F56510969F6E79De
explorer  = https://explorer-bradbury.genlayer.com/address/0xc74956f60E02B50467141080F56510969F6E79De
deploy_tx = 0x66b982087bac055d554296c5c9ed5c45ad7b33009e753901eb34cb790e620b68
faucet    = https://testnet-faucet.genlayer.foundation/
network   = GenLayer Bradbury Testnet (chainId 0x107D)
```

# Value City Detectives
A single-player, browser-based investigation adapted from Samantha Matsa’s workshop. Walk through four districts, interview witnesses, allocate five staff shifts and make a final accusation. The moving courier is optional. Score is intervention value plus evidence-based deduction and the courier bonus. Rankings store the best eight completed cases on the current browser.

## Development
Install Node 22 or later. Run npm install, npm run dev, npm test and npm run build. Vite emits a static site in dist. Deploy the contents together under the same directory. The pinned Three.js module loads from jsDelivr. A canvas district map supports the full investigation if WebGL or the module is unavailable.

## Reuse and verification
assets.js provides procedural characters, buildings, trees and small geometry constructors, in world units. world.js lays out and animates the district. case.js contains authored scenarios and pure budget, decision, scoring and ranking functions. New districts need a location, character, evidence, suspects and priced outcomes. Keep at least one zero-cost choice per district.

Run the Node tests for every change to costs or scoring. For release QA, walk the full route, try unaffordable actions, check the accusation gate, finish, replay, and confirm completed scores persist. Check both WebGL and fallback, keyboard and touch movement, and the portfolio return link.

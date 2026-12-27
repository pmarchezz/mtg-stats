# Mtg stats tracking

i want to create a webapp that allows an user to track magic the gathering stats for games of commander and drafts between friends

## Tech

ignore global coding instructions, this is an one-off project and we can define everything from scratch

- app should be a pwa. users should be able to access it once, save it to their main screen, then use it without requiring further interaction with the source website (offline is not a requirement, can hit services like card databases or stuff like that)
- storage should be local to the user phone. likely browser based
- app should be minimal but clean and maintainable. dont produce a html blob, but also don't overengineer. if possible i'd appreciate using vue
- no auth, no data sharing of any kind, data fully local

## Functional

four main screens:
- home
    - shows a mix of stats for the current player, for both draft and commander: win/draw/loss/winrate
    - shows compact table for both game modes (togglable between the two)
        - players sorted by winrate, same stats
- events
    - lists all events
        - list view with event type, date, a delete button, and opens event detail when clicked/tapped
        - basic filter for draft/commander/all
        - show if an event is open or not
    - has a button to create a new event
        - allows to specify
            - draft or commander
            - date (pre-popupated with today but can be changed)
            - number of players
            - players (only registered ones, dont allow entry here)
            - if commander: the commander for each player
            - if draft: best of 1, or best of 3
        - when the basic info are entered, the event goes into "open event" mode, where it is possible to add results to the event
            - commander: player standings (winner, second, third, ...)
            - draft: wins/losses (allow to add matches, for each match specify 2 players, and the results. like 0-1 for best of 1, 2-1 for best of three)
        - allow to close the event when it is over. for draft, produce a ranking of the players at the end (also show it when an old event is reopened)
- stats
    - 2 ways of access: commander/draft complete ranking/standings, and player stats
    - for commander/draft complete ranking/standings, show the complete table (tbd ranking order, maybe discuss details later)
    - player stats:
        - commander: general winrate, winrate for each commander used
        - draft: general winrate, winrate by color combination
- players
    - lists saved player (and allows to delete them)
    - allows to add new players (just the player name, no other info needed)

## Further info

- app should be thought with mobile in mind. touch interaction will be the main way to interact. design accordingly
- use magic symbols when needed. see for example https://github.com/Investigamer/mtg-vectors . for sure for mana symbols when showing or adding colors used and similar stats
- for commanders, you can use https://scryfall.com/docs/api api to autocomplete commanders when the user needs to entry one. propose the ones already used by that player, if none available call api as autocomplete just when user starts entrying something
- there are some screenshots in ai/screens. a friend tried to do a similar application so we can use them as reference, but VERY LOOSELY. the general style is fine, (mobile first, etc) but treat it as an inspiration, not a requirement. the screens are also different, so...yeah i think i explained myself

## What to do

- fetch information about all of the above. if you're missing something, ask
- discuss with me points that are not clear
- produce a detailed design document, that will allow a coder to do a precise implementation
    - should be human readable
    - should NOT be a tech plan. just a very detailed description of features and tech choices
    - outline clearly what do you envision for each screen. a sort of wireframe would be desirable but probably too hard to ask?
    - write to ai/specs.md
- i will ask later to implement that after rewiewing manually

## The MOST important rune

NEVER, FOR ANY REASON, WRITE/MODIFY ANYTHING OUTSIDE OF THE CURRENT FOLDER (~/dev/test/mtg). NEVER EXECUTE COMMANDS THAT CAN MUTATE OR HAVE DESTRUCTIVE EFFECTS OUTSIDE OF THIS FOLDER
============================================================
                    BLACKJACK HELPER
============================================================

INSTALLATION & SETUP
------------------------------------------------------------

1. Extract the downloaded ZIP file.
2. Open the "blackjack-helper-upgraded" folder.
3. Make sure these three files are in the same folder:

   - index.html
   - styles.css
   - script.js

4. Double-click "index.html" to launch the application
   in your default browser.


FILE STRUCTURE & DEPENDENCIES
------------------------------------------------------------

The application uses the following file connections:

- index.html loads styles.css for the visual design.
- index.html loads script.js for the calculator and game logic.
- Keep all three files in the same folder.
- If you move either CSS or JavaScript file, update its
  corresponding path in index.html.

NOTE:
Google Fonts is used for typography. The application
otherwise works offline without an internet connection.


DEFAULT STRATEGY SETTINGS
------------------------------------------------------------

Decks:                 6 Decks
Dealer Rule:           Stand on Soft 17 (S17)
Double After Split:    Allowed (DAS)
Late Surrender:        Not Available
Blackjack Payout:      3:2
Double Down:           Allowed on Any First Two Cards
Dealer Peek:           US-Style Dealer Peek


HOW TO PLAY BLACKJACK
------------------------------------------------------------

1. INITIAL DEAL
------------------------------------------------------------

- The player receives two face-up cards.
- The dealer receives two cards:
  - One face-up card, called the UP CARD.
  - One face-down card, called the HOLE CARD.


2. NATURAL BLACKJACK
------------------------------------------------------------

A natural Blackjack occurs when the player's initial two
cards consist of an Ace and any 10-value card (10, J, Q, K).

- Player Blackjack: Pays 3:2.
- Dealer Blackjack: Results in a push if the player also
  has Blackjack.
- Blackjack only applies to the initial two cards.


3. PLAYER ACTIONS
------------------------------------------------------------

HIT
Draw another card. You can continue hitting until you
stand or exceed 21.

STAND
Keep your current hand total and end your turn.

DOUBLE DOWN
Double your original bet and receive exactly one additional
card. You must automatically stand afterward.
Available only on the initial two cards.

SPLIT
Separate a pair of equal-value cards into two independent
hands. An additional bet equal to your original bet is
required.


4. DEALER'S TURN
------------------------------------------------------------

Once the player finishes their turn:

1. The dealer reveals the face-down Hole Card.
2. The dealer must hit until reaching at least 17.
3. The dealer must stand on 17 or higher, including
   Soft 17 (S17).


5. PAYOUTS & RESULTS
------------------------------------------------------------

WIN
The player has a higher total than the dealer without
exceeding 21, or the dealer busts.
Payout: 1:1

BLACKJACK
The player receives a natural Blackjack.
Payout: 3:2

LOSS
The player busts (exceeds 21) or has a lower total than
the dealer.
Payout: Original bet is lost.

PUSH
The player and dealer have the same final total, or both
have Blackjack.
Payout: Original bet is returned.


IMPORTANT NOTES
------------------------------------------------------------

- The helper uses the default strategy settings listed
  above when calculating recommended actions.
- Actual casino rules may vary.
- Make sure the table rules match the selected strategy
  profile for accurate recommendations.


============================================================

/*
 * Blackjack Helper
 * Strategy profile: six decks, US peek, double on any first two cards.
 * Settings let you switch S17/H17, DAS, and late surrender.
 *
 * This is a total-dependent basic-strategy chart, not a card counter or
 * finite-shoe EV solver. See the source link in index.html for the base chart.
 */

"use strict";

const CARDS = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "A"];
const DEALER_LABELS = [...CARDS];

const state = {
  dealer: "",
  player: [],
  fromSplit: false,
  soft17: "S17",
  das: true,
  surrender: false,
  payout: "3:2",
};

const el = {
  dealerGrid: document.getElementById("dealerGrid"),
  playerGrid: document.getElementById("playerGrid"),
  dealerValue: document.getElementById("dealerValue"),
  playerCount: document.getElementById("playerCount"),
  handCards: document.getElementById("handCards"),
  resultBox: document.getElementById("resultBox"),
  decisionStatus: document.getElementById("decisionStatus"),
  handSummary: document.getElementById("handSummary"),
  decisionText: document.getElementById("decisionText"),
  decisionDetail: document.getElementById("decisionDetail"),
  extraAdvice: document.getElementById("extraAdvice"),
  soft17Select: document.getElementById("soft17Select"),
  dasSelect: document.getElementById("dasSelect"),
  surrenderSelect: document.getElementById("surrenderSelect"),
  payoutSelect: document.getElementById("payoutSelect"),
  splitHandCheck: document.getElementById("splitHandCheck"),
  rulesNote: document.getElementById("rulesNote"),
};

function valueOf(card) {
  if (card === "A") return 11;
  return Number.parseInt(card, 10);
}

function getHand() {
  let total = 0;
  let aceCount = 0;

  for (const card of state.player) {
    if (card === "A") {
      aceCount += 1;
      total += 11;
    } else {
      total += valueOf(card);
    }
  }

  while (total > 21 && aceCount > 0) {
    total -= 10;
    aceCount -= 1;
  }

  const hasUsableAce = aceCount > 0;
  const isPair =
    state.player.length === 2 &&
    state.player[0] === state.player[1] &&
    (state.player[0] === "A" || Number(state.player[0]) <= 9);

  const natural =
    state.player.length === 2 &&
    !state.fromSplit &&
    total === 21 &&
    state.player.includes("A") &&
    state.player.some((card) => card === "10");

  return {
    total,
    soft: hasUsableAce,
    isPair,
    pairCard: isPair ? state.player[0] : "",
    natural,
    cardCount: state.player.length,
  };
}

function recommendation(action, fallback, detail, className) {
  return { action, fallback, detail, className };
}

function getDecision() {
  const dealer = valueOf(state.dealer);
  const hand = getHand();
  const total = hand.total;
  const firstDecision = hand.cardCount === 2 && !state.fromSplit;
  const canDouble = hand.cardCount === 2 && (!state.fromSplit || state.das);
  const canSplit = firstDecision && hand.isPair;
  const canSurrender = firstDecision && state.surrender && !state.fromSplit;
  const isH17 = state.soft17 === "H17";

  if (hand.cardCount < 2 || !state.dealer) return null;

  if (total > 21) {
    return recommendation("BUST", "", "Your hand is over 21.", "");
  }

  if (hand.natural) {
    const payoutText = state.payout === "3:2"
      ? "A natural blackjack normally pays 3:2 under this selected payout."
      : "Warning: 6:5 blackjack pays less than 3:2.";
    return recommendation("BLACKJACK", "", payoutText, "blackjack");
  }

  // Late surrender decisions for a six-deck game.
  if (canSurrender) {
    if (hand.isPair && hand.pairCard === "8" && dealer === 11 && isH17) {
      return recommendation(
        "SURRENDER",
        "Otherwise SPLIT",
        "Six-deck H17: surrender 8,8 against an Ace when late surrender is offered; otherwise split.",
        "surrender"
      );
    }

    if (!hand.isPair && total === 16 && [9, 10, 11].includes(dealer)) {
      return recommendation(
        "SURRENDER",
        "Otherwise HIT",
        "Late surrender is preferred for a two-card hard 16 against 9, 10, or Ace in this six-deck profile.",
        "surrender"
      );
    }

    if (!hand.isPair && total === 15 && (dealer === 10 || (isH17 && dealer === 11))) {
      return recommendation(
        "SURRENDER",
        "Otherwise HIT",
        isH17 && dealer === 11
          ? "H17 changes hard 15 against an Ace to surrender when late surrender is offered."
          : "Late surrender is preferred for hard 15 against a 10.",
        "surrender"
      );
    }

    if (!hand.isPair && total === 17 && dealer === 11 && isH17) {
      return recommendation(
        "SURRENDER",
        "Otherwise STAND",
        "H17 makes hard 17 against an Ace a late-surrender hand in this six-deck profile.",
        "surrender"
      );
    }
  }

  // Pairs are evaluated before soft/hard totals.
  if (canSplit) {
    const pair = hand.pairCard;

    if (pair === "A" || pair === "8") {
      return recommendation(
        "SPLIT",
        "",
        pair === "A"
          ? "Split Aces. Most tables give each split Ace only one additional card."
          : "Split 8s instead of playing them as a hard 16.",
        "split"
      );
    }

    if (pair === "9" && (dealer >= 2 && dealer <= 6 || dealer === 8 || dealer === 9)) {
      return recommendation("SPLIT", "", "Split 9s against 2–6 and 8–9; otherwise play them as 18.", "split");
    }

    if (pair === "7" && dealer >= 2 && dealer <= 7) {
      return recommendation("SPLIT", "", "Split 7s against dealer 2–7.", "split");
    }

    if (pair === "6" && ((dealer >= 3 && dealer <= 6) || (dealer === 2 && state.das))) {
      return recommendation("SPLIT", "", state.das ? "With DAS, split 6s against 2–6." : "Split 6s against 3–6.", "split");
    }

    if (pair === "4" && state.das && (dealer === 5 || dealer === 6)) {
      return recommendation("SPLIT", "", "Split 4s against 5–6 only when double after split is allowed.", "split");
    }

    if ((pair === "2" || pair === "3") &&
        (dealer >= 4 && dealer <= 7 || (state.das && (dealer === 2 || dealer === 3)))) {
      return recommendation(
        "SPLIT",
        "",
        state.das
          ? `With DAS, split ${pair}s against 2–7.`
          : `Without DAS, split ${pair}s against 4–7.`,
        "split"
      );
    }
  }

  // Soft totals: at least one Ace is still being counted as 11.
  if (hand.soft) {
    if (total >= 19) {
      if (total === 19 && isH17 && dealer === 6 && canDouble) {
        return recommendation("DOUBLE", "Otherwise STAND", "H17: double soft 19 against dealer 6; if doubling is unavailable, stand.", "double");
      }
      return recommendation("STAND", "", `Stand on soft ${total}.`, "stand");
    }

    if (total === 18) {
      if (isH17 && dealer === 2 && canDouble) {
        return recommendation("DOUBLE", "Otherwise STAND", "H17: double soft 18 against dealer 2; if doubling is unavailable, stand.", "double");
      }
      if (dealer >= 3 && dealer <= 6 && canDouble) {
        return recommendation("DOUBLE", "Otherwise STAND", "Double soft 18 against dealer 3–6; if doubling is unavailable, stand.", "double");
      }
      if (dealer >= 9) {
        return recommendation("HIT", "", "Hit soft 18 against 9, 10, or Ace.", "hit");
      }
      return recommendation("STAND", "", "Stand on soft 18 against 2, 7, or 8.", "stand");
    }

    if (total === 17 && dealer >= 3 && dealer <= 6 && canDouble) {
      return recommendation("DOUBLE", "Otherwise HIT", "Double soft 17 against dealer 3–6; if doubling is unavailable, hit.", "double");
    }

    if ((total === 15 || total === 16) && dealer >= 4 && dealer <= 6 && canDouble) {
      return recommendation("DOUBLE", "Otherwise HIT", `Double soft ${total} against dealer 4–6; if doubling is unavailable, hit.`, "double");
    }

    if ((total === 13 || total === 14) && (dealer === 5 || dealer === 6) && canDouble) {
      return recommendation("DOUBLE", "Otherwise HIT", `Double soft ${total} against dealer 5–6; if doubling is unavailable, hit.`, "double");
    }

    return recommendation("HIT", "", `Hit soft ${total}.`, "hit");
  }

  // Hard totals.
  if (total >= 17) {
    return recommendation("STAND", "", `Stand on hard ${total}.`, "stand");
  }

  if (total >= 13 && total <= 16) {
    if (total <= 16 && dealer <= 6) {
      return recommendation("STAND", "", `Stand on hard ${total} against dealer 2–6.`, "stand");
    }
    return recommendation("HIT", "", `Hit hard ${total} against dealer 7–Ace.`, "hit");
  }

  if (total === 12) {
    return dealer >= 4 && dealer <= 6
      ? recommendation("STAND", "", "Stand on hard 12 against dealer 4–6.", "stand")
      : recommendation("HIT", "", "Hit hard 12 against dealer 2, 3, or 7–Ace.", "hit");
  }

  if (total === 11 && canDouble) {
    if (dealer !== 11 || isH17) {
      return recommendation("DOUBLE", "Otherwise HIT", "Double hard 11. Against an Ace, double only under H17 in this profile.", "double");
    }
  }

  if (total === 10 && canDouble && dealer <= 9) {
    return recommendation("DOUBLE", "Otherwise HIT", "Double hard 10 against dealer 2–9.", "double");
  }

  if (total === 9 && canDouble && dealer >= 3 && dealer <= 6) {
    return recommendation("DOUBLE", "Otherwise HIT", "Double hard 9 against dealer 3–6.", "double");
  }

  return recommendation("HIT", "", `Hit hard ${total}.`, "hit");
}

function createCardButton(card, target) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `card-button${card === "10" ? " ten-card" : ""}`;
  button.textContent = card === "10" ? "10 / J / Q / K" : card;
  button.setAttribute("aria-label", `${target === "dealer" ? "Dealer" : "Player"} card ${card}`);

  button.addEventListener("click", () => {
    if (target === "dealer") {
      state.dealer = card;
    } else {
      state.player.push(card);
    }
    render();
  });

  return button;
}

function renderCardButtons() {
  for (const card of DEALER_LABELS) {
    el.dealerGrid.appendChild(createCardButton(card, "dealer"));
  }
  for (const card of CARDS) {
    el.playerGrid.appendChild(createCardButton(card, "player"));
  }
}

function renderHandCards() {
  el.handCards.replaceChildren();

  if (state.player.length === 0) {
    const empty = document.createElement("span");
    empty.className = "empty-hand";
    empty.textContent = "No cards added yet";
    el.handCards.appendChild(empty);
    return;
  }

  state.player.forEach((card) => {
    const chip = document.createElement("span");
    chip.className = "playing-card";
    chip.textContent = card;
    el.handCards.appendChild(chip);
  });
}

function updateSettings() {
  state.soft17 = el.soft17Select.value;
  state.das = el.dasSelect.value === "yes";
  state.surrender = el.surrenderSelect.value === "yes";
  state.payout = el.payoutSelect.value;
  state.fromSplit = el.splitHandCheck.checked;

  const parts = [
    "6 decks",
    state.soft17,
    state.das ? "DAS" : "no DAS",
    state.surrender ? "late surrender" : "no surrender",
    `blackjack ${state.payout}`,
  ];
  el.rulesNote.textContent = `Strategy profile: ${parts.join(" · ")}.`;
}

function renderResult() {
  const hand = getHand();
  const hasDealer = Boolean(state.dealer);
  const enoughCards = hand.cardCount >= 2;

  el.resultBox.className = "recommendation";
  el.extraAdvice.textContent = "Insurance / even money: decline under basic strategy.";

  if (!hasDealer || !enoughCards) {
    el.decisionStatus.textContent = "Waiting for cards";
    el.handSummary.textContent = `Dealer ${state.dealer || "—"} · Your hand ${state.player.join(" + ") || "—"}`;
    el.decisionText.textContent = !hasDealer ? "Choose dealer card" : "Add your second card";
    el.decisionDetail.textContent = "The recommendation appears after you select the dealer upcard and at least two player cards.";
    return;
  }

  const decision = getDecision();
  const kind = hand.soft ? "Soft" : "Hard";
  const handType = hand.natural ? "Natural blackjack" : `${kind} ${hand.total}`;
  el.handSummary.textContent = `${handType} · Dealer ${state.dealer} · ${hand.cardCount} player card${hand.cardCount === 1 ? "" : "s"}`;
  el.decisionStatus.textContent = decision.action === "BUST" ? "Hand is over 21" : "Basic-strategy move";
  el.decisionText.textContent = decision.action;
  el.decisionDetail.textContent = decision.fallback
    ? `${decision.detail} ${decision.fallback}.`
    : decision.detail;

  if (decision.className) el.resultBox.classList.add(decision.className);

  if (state.payout === "6:5") {
    el.extraAdvice.textContent = "Payout warning: 6:5 blackjack is materially worse than 3:2. Prefer a 3:2 table when available.";
  }

  if (state.fromSplit) {
    el.extraAdvice.textContent += " This hand is marked as split; doubles depend on the DAS setting, and surrender is not offered in this helper for split hands.";
  }
}

function render() {
  updateSettings();

  el.dealerValue.textContent = state.dealer || "Not selected";
  el.playerCount.textContent = `${state.player.length} card${state.player.length === 1 ? "" : "s"}`;

  [...el.dealerGrid.children].forEach((button) => {
    button.classList.toggle("selected", button.getAttribute("aria-label") === `Dealer card ${state.dealer}`);
  });

  renderHandCards();
  renderResult();
}

function undo() {
  if (state.player.length > 0) {
    state.player.pop();
  } else {
    state.dealer = "";
  }
  render();
}

function clearPlayer() {
  state.player = [];
  render();
}

function reset() {
  state.dealer = "";
  state.player = [];
  state.fromSplit = false;
  el.splitHandCheck.checked = false;
  render();
}

document.getElementById("undoBtn").addEventListener("click", undo);
document.getElementById("clearPlayerBtn").addEventListener("click", clearPlayer);
document.getElementById("resetBtn").addEventListener("click", reset);

[
  el.soft17Select,
  el.dasSelect,
  el.surrenderSelect,
  el.payoutSelect,
  el.splitHandCheck,
].forEach((control) => control.addEventListener("change", render));

document.addEventListener("keydown", (event) => {
  const target = event.target;
  if (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  ) {
    return;
  }

  const key = event.key.toUpperCase();

  if (key === " " || key === "ENTER") {
    event.preventDefault();
    reset();
    return;
  }

  if (key === "BACKSPACE") {
    event.preventDefault();
    undo();
    return;
  }

  let card = "";
  if ("23456789".includes(key)) card = key;
  else if ("0JQK".includes(key)) card = "10";
  else if (key === "A") card = "A";

  if (!card) return;

  if (!state.dealer) state.dealer = card;
  else state.player.push(card);

  render();
});

renderCardButtons();
render();

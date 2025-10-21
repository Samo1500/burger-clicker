/* ...existing code... */
const btn = document.getElementById('burger-btn');
const scoreEl = document.getElementById('score');
const upgradeBtn = document.getElementById('upgrade-btn');
const hireBtn = document.getElementById('hire-btn');
const workersContainer = document.getElementById('workers');

let bitten = false;
let revertTimeout = null; // added to auto-revert
let score = 0;
let perClick = 1; // make 1 score instead of 2
const STARTING_UPGRADE_COST = 20;
let currentUpgradeCost = STARTING_UPGRADE_COST;

let hireCost = 150;         // cost for first "fat man"
let hireCount = 0;          // how many hired
let hireInterval = null;    // interval that awards per-second income

// additional basic upgrade (acts like the first upgrade): +1 per purchase
let empowerCost = 500;
let empowerCount = 0; // number of auto-bite auto-clickers purchased
let autoInterval = null; // interval awarding auto-bites per second

let grandmaCost = 25;
let grandmomCount = 0; // number of grandmoms hired
let grandmaInterval = null; // interval awarding grandmom passive income per second

/* create or update visible worker avatars around the burger */
function renderWorkers(count) {
  if (!workersContainer) return;
  // remove extras if needed
  while (workersContainer.children.length > count) {
    workersContainer.removeChild(workersContainer.lastChild);
  }
  // add missing workers
  for (let i = workersContainer.children.length; i < count; i++) {
    const w = document.createElement('div');
    w.className = 'worker';
    // simple avatar markup
    w.innerHTML = `<div class="avatar" aria-hidden="true"><div class="head"></div><div class="body"></div></div>`;
    workersContainer.appendChild(w);
    // small stagger so they pop in nicely
    requestAnimationFrame(() => w.classList.add('visible'));
  }
  // position all workers in a circle around center
  const radiusX = 170; // horizontal radius (moved further from burger)
  const radiusY = 140; // vertical radius (moved further from burger)
  const nodes = Array.from(workersContainer.children);
  nodes.forEach((el, idx) => {
    const angle = (idx / nodes.length) * Math.PI * 2 - Math.PI/2; // start at top
    const x = Math.cos(angle) * radiusX + (workersContainer.clientWidth/2) - (el.clientWidth/2);
    const y = Math.sin(angle) * radiusY + (workersContainer.clientHeight/2) - (el.clientHeight/2);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    // subtle rotation to face center
    const deg = (angle * 180 / Math.PI) + 90;
    el.style.transform = `rotate(${deg}deg)`;
  });

  // add two small "guys" to the right of the first worker (if any)
  // Note: side-worker extras removed — each hire adds exactly one worker avatar.
}

/* update render when hireCount changes and when window resizes */
function onHireCountChanged() {
  renderWorkers(hireCount);
}
window.addEventListener('resize', () => renderWorkers(hireCount));

function updateState() {
  if (bitten) {
    btn.classList.add('bitten');
  } else {
    btn.classList.remove('bitten');
  }
  if (scoreEl) scoreEl.textContent = `Score: ${score}`;
  if (upgradeBtn) {
    upgradeBtn.textContent = `Buy +1 (cost: ${currentUpgradeCost})`;
    upgradeBtn.disabled = score < currentUpgradeCost;
    upgradeBtn.classList.toggle('bought', false);
  }
  if (hireBtn) {
    hireBtn.textContent = `Hire Fat Man (cost: ${hireCost})`;
    // lock hiring until the player has bought at least one basic upgrade
    const upgradeBought = currentUpgradeCost !== STARTING_UPGRADE_COST;
    hireBtn.disabled = !upgradeBought || score < hireCost;
    hireBtn.title = upgradeBought ? `You have ${hireCount} hired. Each gives +1 score/sec.` : 'Locked — buy a basic upgrade first to unlock hiring.';
  }
  // second basic upgrade UI (behaves like the first): +1 per purchase
  const empowerBtn = document.getElementById('empower-btn');
  if (empowerBtn) {
    empowerBtn.textContent = `Hire Grandmom (cost: ${grandmaCost})`;
    empowerBtn.disabled = score < grandmaCost;
    empowerBtn.title = `Hired ${grandmomCount} times. Each gives +1 score/sec.`;
  }
}

function biteTemporarily() {
  score += perClick;
  bitten = true;
  updateState();
  if (revertTimeout) clearTimeout(revertTimeout);
  revertTimeout = setTimeout(() => {
    bitten = false;
    updateState();
    revertTimeout = null;
  }, 0);
}

// upgrade purchase handler
if (upgradeBtn) {
  upgradeBtn.addEventListener('click', () => {
    if (score >= currentUpgradeCost) {
      score -= currentUpgradeCost;
      perClick += 1; // increase per-click by 1
      currentUpgradeCost = Math.max(1, Math.ceil(currentUpgradeCost * 2));
      updateState();
    }
  });
}

/* modify hire handler to call rendering */
if (hireBtn) {
  hireBtn.addEventListener('click', () => {
    // ensure hire is unlocked by buying at least one basic upgrade
    const upgradeBought = currentUpgradeCost !== STARTING_UPGRADE_COST;
    if (!upgradeBought) return;
    if (score >= hireCost) {
      score -= hireCost;
      hireCount += 1;
      hireCost = Math.max(1, Math.ceil(hireCost * 2));
      if (!hireInterval) {
        hireInterval = setInterval(() => {
          if (hireCount > 0) {
            score += hireCount;
            updateState();
          }
        }, 1000);
      }
      updateState();
      onHireCountChanged(); // show the worker
    }
  });
}

/* empower (now acts like a second +1-per-click upgrade) handler */
const empowerBtn = document.getElementById('empower-btn');
if (empowerBtn) {
  empowerBtn.addEventListener('click', () => {
    if (score >= grandmaCost) {
      score -= grandmaCost;
      grandmomCount += 1; // each grandmom gives +1 score/sec
      // increase cost by 33% each purchase (rounded up)
      grandmaCost = Math.max(1, Math.ceil(grandmaCost * 1.33));
      // start interval if needed
      if (!grandmaInterval) {
        grandmaInterval = setInterval(() => {
          if (grandmomCount > 0) {
            score += grandmomCount;
            updateState();
          }
        }, 1000);
      }
      updateState();
    }
  });
}

btn.addEventListener('click', () => {
  biteTemporarily();
});

btn.addEventListener('keydown', (e) => {
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    biteTemporarily();
  }
});

// ensure initial render on load
renderWorkers(hireCount);

// initialize
updateState();
/* ...existing code... */
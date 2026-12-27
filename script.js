const BAR_COUNT = 9;

let fakeBar;
let scales; // The bar numbers on each side.
let realBars; // Bars the player has marked as real.
let weighCount;
let gameOver;

function newGame() {
    fakeBar = Math.floor(Math.random() * BAR_COUNT) + 1;
    scales = { left: [], right: [] };
    realBars = new Set();
    weighCount = 0;
    gameOver = false;
    showMessage('');
    render();
}

function removeBar(bar) {
    scales.left = scales.left.filter((other) => other !== bar);
    scales.right = scales.right.filter((other) => other !== bar);
}

// A bar can only be in one place, so adding it to one side takes it off the other.
function addBar(bar, side) {
    removeBar(bar);
    scales[side].push(bar);
    render();
}

function markAsReal(bar) {
    if (bar === fakeBar) {
        endGame('You marked the fake bar as real! Game over.', true);
        return;
    }
    realBars.add(bar);
    removeBar(bar);
    if (realBars.size === BAR_COUNT - 1) {
        endGame(`Fake bar is Bar ${fakeBar}. Found in ${weighCount} weighings.`);
        return;
    }
    render();
}

function endGame(message, lost = false) {
    gameOver = true;
    showMessage(message, lost);
    render();
}

// Every real bar weighs 1 and the fake one weighs nothing.
function weigh() {
    const weightOf = (bars) => bars.filter((bar) => bar !== fakeBar).length;
    const left = weightOf(scales.left);
    const right = weightOf(scales.right);

    let result = 'Scales are balanced.';
    if (left < right) result = 'Left Scale is lighter.';
    if (right < left) result = 'Right Scale is lighter.';

    weighCount += 1;
    showMessage(`${result} Weigh attempts: ${weighCount}`);
}

function clearScales() {
    scales = { left: [], right: [] };
    render();
}

function showMessage(text, lost = false) {
    const message = document.getElementById('resultMessage');
    message.textContent = text;
    message.classList.toggle('lost', lost);
}

function createBar(bar) {
    const element = document.createElement('span');
    element.className = realBars.has(bar) ? 'bar real-bar' : 'bar';
    element.textContent = `Bar ${bar}`;
    return element;
}

function createButton(label, bar, onClick) {
    const button = document.createElement('button');
    button.textContent = label;
    button.setAttribute('aria-label', `${label}: Bar ${bar}`);
    button.disabled = gameOver || realBars.has(bar);
    button.addEventListener('click', onClick);
    return button;
}

function createBarRow(bar) {
    const row = document.createElement('div');
    row.className = 'bar-container';
    row.append(
        createBar(bar),
        createButton('Add to Left', bar, () => addBar(bar, 'left')),
        createButton('Add to Right', bar, () => addBar(bar, 'right')),
        createButton('Remove', bar, () => {
            removeBar(bar);
            render();
        }),
        createButton('Mark as Real', bar, () => markAsReal(bar)),
    );
    return row;
}

function render() {
    const bars = Array.from({ length: BAR_COUNT }, (_, index) => index + 1);
    document.getElementById('barsContainer').replaceChildren(...bars.map(createBarRow));
    document.querySelector('#leftScale .bars').replaceChildren(...scales.left.map(createBar));
    document.querySelector('#rightScale .bars').replaceChildren(...scales.right.map(createBar));
    document.getElementById('weigh').disabled = gameOver || scales.left.length + scales.right.length === 0;
    document.getElementById('clear').disabled = gameOver;
}

document.getElementById('weigh').addEventListener('click', weigh);
document.getElementById('clear').addEventListener('click', clearScales);
document.getElementById('reset').addEventListener('click', newGame);
newGame();

const BARS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

// Decides which bar is the fake one, by fixing the random number the game picks it with.
const startGame = (fakeBar) => {
  cy.visit('index.html', {
    onBeforeLoad: (win) => cy.stub(win.Math, 'random').returns((fakeBar - 0.5) / BARS.length),
  });
};

const press = (label, bar) => cy.get(`[aria-label="${label}: Bar ${bar}"]`).click();
const message = () => cy.get('#resultMessage');

const weigh = (left, right) => {
  cy.get('#clear').click();
  left.forEach((bar) => press('Add to Left', bar));
  right.forEach((bar) => press('Add to Right', bar));
  cy.get('#weigh').click();
  return message().invoke('text');
};

// Weigh one third of the bars against another. The fake is in the lighter third,
// or in the one left out if they balance.
const findFake = (bars) => {
  if (bars.length === 1) return cy.wrap(bars[0]);
  const third = bars.length / 3;
  const [left, right, rest] = [bars.slice(0, third), bars.slice(third, 2 * third), bars.slice(2 * third)];
  return weigh(left, right).then((result) => {
    if (result.includes('Left')) return findFake(left);
    if (result.includes('Right')) return findFake(right);
    return findFake(rest);
  });
};

describe('Find the Fake Gold Bar', () => {
  BARS.forEach((fakeBar) => {
    it(`finds the fake in two weighings when it is bar ${fakeBar}`, () => {
      startGame(fakeBar);
      findFake(BARS).then((found) => {
        expect(found).to.equal(fakeBar);
        BARS.filter((bar) => bar !== found).forEach((bar) => press('Mark as Real', bar));
      });
      message().should('have.text', `Fake bar is Bar ${fakeBar}. Found in 2 weighings.`);
    });
  });

  it('ends the game when the fake bar is marked as real', () => {
    startGame(5);
    press('Mark as Real', 5);
    message().should('contain', 'Game over').and('have.class', 'lost');
    cy.get('#weigh').should('be.disabled');
    cy.get('[aria-label="Mark as Real: Bar 1"]').should('be.disabled');
  });

  it('moves a bar that is added to the other side', () => {
    startGame(1);
    press('Add to Left', 2);
    press('Add to Right', 2);
    cy.get('#leftScale .bar').should('not.exist');
    cy.get('#rightScale .bar').should('have.length', 1);
  });

  it('takes a bar off the scale with Remove, and all of them with Clear Scales', () => {
    startGame(1);
    [2, 3, 4].forEach((bar) => press('Add to Left', bar));
    press('Remove', 3);
    cy.get('#leftScale .bar').should('have.length', 2);
    cy.get('#clear').click();
    cy.get('#leftScale .bar').should('not.exist');
    cy.get('#weigh').should('be.disabled');
  });

  it('starts over with Reset', () => {
    startGame(5);
    weigh([1], [2]);
    press('Mark as Real', 5);
    cy.get('#reset').click();
    message().should('be.empty').and('not.have.class', 'lost');
    cy.get('.real-bar').should('not.exist');
    weigh([1], [2]).should('contain', 'Weigh attempts: 1');
  });
});

/**
 * The menu on phones that don't know popovers, like iPhones that stop at iOS 16. Only they load this file (see Header.tsx).
 * It does what other browsers do by themselves: the button opens and closes the menu, and Escape or a tap elsewhere closes it.
 */
export function openMenuByHand(button: HTMLElement, menu: HTMLElement) {
  const show = (isOpen: boolean) => {
    menu.toggleAttribute('data-open', isOpen);
    button.setAttribute('aria-expanded', String(isOpen));
  };
  const isOpen = () => menu.hasAttribute('data-open');

  // The header closes its menu with this one, after a choice.
  menu.hidePopover = () => show(false);
  show(false);

  button.addEventListener('click', () => show(!isOpen()));
  addEventListener('pointerdown', ({ target }) => {
    if (target instanceof Node && !menu.contains(target) && !button.contains(target)) show(false);
  });
  addEventListener('keydown', ({ key }) => {
    if (key !== 'Escape' || !isOpen()) return;
    show(false);
    button.focus();
  });
}

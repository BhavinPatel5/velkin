/**
 * False for the move events a browser makes up when the page changes under a resting pointer, as
 * Safari does after a list opens, filters or scrolls. Lists whose highlight follows the pointer use
 * this so that the pointer cannot take the highlight away from the keyboard.
 */
export function pointerMoved(event: MouseEvent): boolean {
  return event.movementX !== 0 || event.movementY !== 0;
}

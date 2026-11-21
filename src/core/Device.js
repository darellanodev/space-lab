/** True on phones and tablets (the main pointer is a finger). */
export function isTouchDevice() {
  return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || (navigator.maxTouchPoints > 0 && !window.matchMedia('(hover: hover)').matches);
}

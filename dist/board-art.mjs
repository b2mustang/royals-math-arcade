import {loadPainting} from './painted-art.mjs';

// The diagrams can be rebuilt on every step. Keep the original SVG until decode succeeds.
export function dressBoard(container, files) {
  for (const name of files) {
    loadPainting(name + '.png').then(image => {
      if (image) container.classList.add('has-' + name.split('/').pop());
    });
  }
}

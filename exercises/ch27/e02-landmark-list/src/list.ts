// 27.2 The landmark list
//
// Beside the map, the atlas room lists its landmarks. Write renderList,
// which fills an element with that list, using document.createElement and
// textContent: no HTML is written as text, so no name can ever be read as
// HTML. (Some of the archive's names were typed in by hand in 1887. One
// of the check's names contains a <script> tag.)
//
// renderList(container, landmarks) leaves `container` holding exactly one
// child:
//
//   <ul>
//     <li data-id="corrin"><strong>Mount Corrin</strong> (peak, 2914 m)</li>
//     <li data-id="sedge"><strong>Lake Sedge</strong> (lake, 312 m)</li>
//   </ul>
//
//   - one <li> for each landmark, in the order given;
//   - the landmark's id in the item's data-id attribute (dataset.id);
//   - the name in a <strong>, then the text " (kind, elevation m)";
//   - whatever the container held before is gone, so calling renderList a
//     second time replaces the list and does not add to it;
//   - for an empty list, no <ul>: one <p class="empty"> that says
//     "No landmarks to show."
//
// Then look at it:  cd exercises/ch27/e02-landmark-list && npx vite
import type { Landmark } from './landmarks.ts'

export function renderList(container: HTMLElement, landmarks: readonly Landmark[]): void {
  // TODO
}

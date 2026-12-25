/** The public places: school, police box, library, hospital, aquarium, shrine, hot spring and tea house. */
import { withHints } from "./places-kit";
import { rooms as school } from "./places-school";
import { rooms as sea } from "./places-sea";
import { rooms as tea } from "./places-tea";
import { rooms as town } from "./places-town";

export const rooms = withHints({ ...school, ...town, ...sea, ...tea }, {
  school: "せんせいに はなしましょう (talk to the teacher)",
  police: "おまわりさんに はなしましょう (talk to the officer)",
  library: "カウンターで カードを つくりましょう (get a card at the counter)",
  hospital: "まず うけつけへ (start at reception)",
  aquarium: "まず きっぷを かいましょう (buy a ticket first)",
  shrine: "てみずで てを あらいましょう (wash your hands first)",
  onsen: "げたばこに くつを いれましょう (shoes in the locker)",
  "onsen-bath": "まず からだを あらいましょう (wash before the bath)",
  teahouse: "くつを ぬいで あがりましょう (shoes off, then step up)",
});

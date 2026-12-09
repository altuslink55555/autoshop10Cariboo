import { initUI, addStrings } from "./ui.js";
import strings from "./tires-strings.js";

addStrings(strings);
initUI();
document.documentElement.classList.add("ready");

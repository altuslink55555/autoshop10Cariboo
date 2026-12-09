import { initUI, addStrings } from "./ui.js";
import strings from "./legal-strings.js";

addStrings(strings);
initUI();
document.documentElement.classList.add("ready");

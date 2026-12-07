import { initUI, addStrings } from "./ui.js";
import strings from "./tires-strings.js";
import { terrain } from "../vendor/hairline.js";

addStrings(strings);
initUI();
terrain(document.getElementById("terrain"), { play: true, intensity: 0.4, theme: "dark", label: "Decorative surface plot" });
document.documentElement.classList.add("ready");

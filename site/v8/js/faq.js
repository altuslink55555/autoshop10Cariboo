import { initUI, addStrings } from "./ui.js";
import strings from "./faq-strings.js";

addStrings(strings);
addStrings({
  "faq.h1": { en: "Questions customers ask us.", fr: "Les questions que nos clients nous posent." },
  "faq.cta": { en: "Still have a question? Call us, or book a time online.", fr: "Encore une question? Appelez-nous ou réservez en ligne." },
});
initUI();
document.documentElement.classList.add("ready");

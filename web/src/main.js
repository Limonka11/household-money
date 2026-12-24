import { html, render, useMemo, useState } from "../vendor/preact-htm.js";
import { HouseholdApp } from "./HouseholdApp.js";
import { createLedger } from "./ledger.js";
import { ledgerStorage, settingsStorage } from "./phoneStorage.js";
import { currentPlace } from "./place.js";
import { InstallScreen } from "./screens/InstallScreen.js";
import { LinkScreen } from "./screens/LinkScreen.js";
import { sendChangesTo, sheetLinkFrom } from "./sheetLink.js";

const place = currentPlace();
const savedSettings = settingsStorage.load();
const startingSettings = { ...savedSettings, sheetLink: sheetLinkFrom(location.href) ?? savedSettings.sheetLink };

const App = ({ installPrompt }) => {
  const [settings, setSettings] = useState(startingSettings);
  const [skippedInstall, setSkippedInstall] = useState(false);

  const { sheetLink, person } = settings;
  const ledger = useMemo(
    () => sheetLink && createLedger({ ...ledgerStorage(sheetLink), sendChanges: sendChangesTo(sheetLink) }),
    [sheetLink],
  );

  const changeSettings = (patch) => {
    const changed = { ...settings, ...patch };
    settingsStorage.store(changed);
    setSettings(changed);
  };

  if (!ledger) return html`<${LinkScreen} onConnect=${(link) => changeSettings({ sheetLink: link })} />`;

  const isSetUp = person || skippedInstall;
  if (place !== "installed" && !isSetUp) {
    return html`<${InstallScreen}
      place=${place}
      installPrompt=${installPrompt}
      onSkip=${() => setSkippedInstall(true)}
    />`;
  }

  return html`<${HouseholdApp}
    ledger=${ledger}
    sheetLink=${sheetLink}
    person=${person}
    onChoosePerson=${(name) => changeSettings({ person: name })}
  />`;
};

const root = document.getElementById("app");
const draw = (installPrompt) => render(html`<${App} installPrompt=${installPrompt} />`, root);

settingsStorage.store(startingSettings);
addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  draw(event);
});
draw(null);
navigator.serviceWorker?.register("./sw.js");

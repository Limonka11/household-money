import { html, useState } from "../../vendor/preact-htm.js";
import { sheetLinkFrom } from "../sheetLink.js";

/** Shown when the app was opened without its private link. */
export const LinkScreen = ({ onConnect }) => {
  const [appLink, setAppLink] = useState("");
  const sheetLink = sheetLinkFrom(appLink);
  const isWrong = appLink !== "" && !sheetLink;

  return html`
    <main class="setup-screen">
      <h1>Paste your link</h1>
      <p>It's the link you opened or got sent. You only do this once.</p>
      <input
        aria-label="Your link"
        placeholder="https://"
        inputmode="url"
        aria-invalid=${isWrong}
        value=${appLink}
        onInput=${(event) => setAppLink(event.currentTarget.value.trim())}
        onKeyDown=${(event) => event.key === "Enter" && sheetLink && onConnect(sheetLink)}
      />
      ${isWrong && html`<p class="problem">This link is incomplete. Copy the whole link and paste it again.</p>`}
      <button class="main-button" disabled=${!sheetLink} onClick=${() => onConnect(sheetLink)}>Continue</button>
    </main>
  `;
};

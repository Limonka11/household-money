import { html, useEffect, useState } from "../../vendor/preact-htm.js";
import { Icon } from "../components/Icon.js";

const IphoneSteps = () => html`
  <ol class="card">
    <li>Tap <b>Share</b> <${Icon} name="share" /> in Safari. It may be under <b>•••</b></li>
    <li>Tap <b>Add to Home Screen</b></li>
    <li>Open <b>Our money</b> from your home screen</li>
  </ol>
`;

const AndroidSteps = ({ installPrompt }) => {
  if (installPrompt) {
    return html`<button class="main-button" onClick=${() => installPrompt.prompt()}>Add to home screen</button>`;
  }
  return html`
    <ol class="card">
      <li>Tap <b>⋮</b> in Chrome</li>
      <li>Tap <b>Add to Home screen</b></li>
      <li>Open <b>Our money</b> from your home screen</li>
    </ol>
  `;
};

const ComputerSteps = () => {
  const [qrImage, setQrImage] = useState(null);
  useEffect(() => {
    import("../../vendor/qrcode.js").then(({ default: qrcode }) => {
      const code = qrcode(0, "M");
      code.addData(location.href);
      code.make();
      setQrImage(code.createDataURL(6, 12));
    });
  }, []);
  return html`<img class="qr" src=${qrImage} alt="QR code with the link to this app" />`;
};

const StepsFor = ({ place, installPrompt }) => {
  switch (place) {
    case "iphone":
      return html`<${IphoneSteps} />`;
    case "android":
      return html`<${AndroidSteps} installPrompt=${installPrompt} />`;
    case "computer":
      return html`<${ComputerSteps} />`;
    default:
      throw new Error(`No install steps for ${place}`);
  }
};

const titleFor = (place) => {
  if (place === "computer") return "Scan this with both phones";
  return "Put it on your home screen";
};

export const InstallScreen = ({ place, installPrompt, onSkip }) => html`
  <main class="setup-screen">
    <h1>${titleFor(place)}</h1>
    <${StepsFor} place=${place} installPrompt=${installPrompt} />
    <button class="text-button" onClick=${onSkip}>Use it here instead</button>
  </main>
`;

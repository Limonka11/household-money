import { html, useState } from "../../vendor/preact-htm.js";
import { appLinkFor } from "../sheetLink.js";
import { Icon } from "./Icon.js";

const openShareMenu = async (link) => {
  try {
    await navigator.share({ title: "Our money", url: link });
  } catch (error) {
    if (error.name !== "AbortError") throw error;
  }
};

export const ShareButton = ({ sheetLink }) => {
  const [label, setLabel] = useState("Share with your partner");
  const share = async () => {
    const link = appLinkFor(sheetLink);
    if (navigator.share) return openShareMenu(link);
    await navigator.clipboard.writeText(link);
    setLabel("Link copied");
  };
  return html`<button class="soft-button" onClick=${share}><${Icon} name="share" />${label}</button>`;
};

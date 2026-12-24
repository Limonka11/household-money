import { html, useState } from "../../vendor/preact-htm.js";

export const NameScreen = ({ knownNames, onChoose }) => {
  const [name, setName] = useState("");
  const submit = (event) => {
    event.preventDefault();
    if (name.trim()) onChoose(name.trim());
  };

  return html`
    <main class="setup-screen">
      <h1>What's your name?</h1>
      <p>So you can both see who paid.</p>
      ${knownNames.map(
        (knownName) =>
          html`<button key=${knownName} class="soft-button" onClick=${() => onChoose(knownName)}>I'm ${knownName}</button>`,
      )}
      <form onSubmit=${submit}>
        <input
          aria-label="Your name"
          placeholder="Your name"
          autocomplete="given-name"
          maxlength="40"
          value=${name}
          onInput=${(event) => setName(event.currentTarget.value)}
        />
        <button class="main-button" disabled=${!name.trim()}>Start</button>
      </form>
    </main>
  `;
};

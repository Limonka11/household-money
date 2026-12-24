import { useEffect, useState } from "../vendor/preact-htm.js";

const FIRST_VIEW = { screen: "add" };

/** Keeps the open screen in the browser history, so Android's back gesture goes back one screen. */
export const useView = () => {
  const [view, setView] = useState(history.state ?? FIRST_VIEW);

  useEffect(() => {
    const showView = (event) => setView(event.state ?? FIRST_VIEW);
    addEventListener("popstate", showView);
    return () => removeEventListener("popstate", showView);
  }, []);

  const open = (nextView) => {
    history.pushState(nextView, "");
    setView(nextView);
    scrollTo(0, 0);
  };
  const replace = (nextView) => {
    history.replaceState(nextView, "");
    setView(nextView);
  };
  return { view, open, replace, back: () => history.back() };
};

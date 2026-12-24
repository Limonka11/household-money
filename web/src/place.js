/** Where the app is open: "installed", "iphone", "android" or "computer". */
export const currentPlace = () => {
  if (matchMedia("(display-mode: standalone)").matches || navigator.standalone) return "installed";
  if (!matchMedia("(pointer: coarse)").matches) return "computer";
  if ("standalone" in navigator) return "iphone";
  return "android";
};

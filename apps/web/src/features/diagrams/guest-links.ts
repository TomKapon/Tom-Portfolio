// A second click on the same fragment does not fire hashchange.
export function followGuestLinks(
  section: "topology" | "inventory",
  show: (guest: string) => void,
) {
  const prefix = "#" + section + "-";
  function locate() {
    const hash = window.location.hash;
    if (hash.startsWith(prefix)) show(hash.slice(prefix.length));
  }
  function repeat(event: MouseEvent) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !(event.target instanceof Element)
    )
      return;
    const link = event.target.closest<HTMLAnchorElement>(
      `a[href^="${prefix}"]`,
    );
    if (link?.hash === window.location.hash) locate();
  }
  locate();
  window.addEventListener("hashchange", locate);
  document.addEventListener("click", repeat);
  return () => {
    window.removeEventListener("hashchange", locate);
    document.removeEventListener("click", repeat);
  };
}

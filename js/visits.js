/* Visitor counts, sent to evanstratemeyer.goatcounter.com (no cookies). Runs only on the live site.
   Page views count on their own. track(name, title) counts an event, such as a project being opened.
   To leave your own visits out, open the site once with #toggle-goatcounter at the end of the address. */
(() => {
  const live = location.hostname === "evanstratemeyer.github.io";
  const waiting = [];
  const send = (e) => window.goatcounter.count({ path: e[0], title: e[1], event: true });

  window.track = (name, title) => {
    if (!live) return;
    const e = [name, title];
    window.goatcounter?.count ? send(e) : waiting.push(e);
  };
  if (!live) return;

  const s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.dataset.goatcounter = "https://evanstratemeyer.goatcounter.com/count";
  s.addEventListener("load", () => waiting.splice(0).forEach(send));
  document.head.append(s);

  const click = (ev) => {
    if (ev.type === "auxclick" && ev.button !== 1) return;
    const href = ev.target.closest?.("a[href]")?.href || "";
    if (href.endsWith("Resume.pdf")) track("resume", "Opened resume");
    else if (href.startsWith("mailto:")) track("email", "Clicked email");
    else if (href.includes("linkedin.com/")) track("linkedin", "Clicked LinkedIn");
  };
  document.addEventListener("click", click);
  document.addEventListener("auxclick", click);
})();

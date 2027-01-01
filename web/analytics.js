// Kitomation — Privacy-First Analytics (cookie-free, kid-friendly)
// Plug in your GoatCounter site code (free & open-source at https://www.goatcounter.com/)
// OR Cloudflare Web Analytics token below to start receiving live stats.
const KITOMATION_ANALYTICS = {
  goatcounterCode: "", // e.g. "kitomation" -> loads https://kitomation.goatcounter.com/count
  debug: false,
};

window.kitomationTrack = function (eventName, props = {}) {
  if (KITOMATION_ANALYTICS.debug) {
    console.log("[Kitomation Analytics]", eventName, props);
  }
  if (window.goatcounter && typeof window.goatcounter.count === "function") {
    window.goatcounter.count({
      path: `${location.pathname}#${eventName}`,
      title: `${eventName} ${props.label || ""}`.trim(),
      event: true,
    });
  }
};

(function loadProvider() {
  if (!KITOMATION_ANALYTICS.goatcounterCode) return;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.dataset.goatcounter = `https://${KITOMATION_ANALYTICS.goatcounterCode}.goatcounter.com/count`;
  document.head.appendChild(s);
})();

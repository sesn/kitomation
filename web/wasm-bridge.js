// Kitomation — Blood + WASM Bridge
// Automatically loads ./wasm/validator.wasm if built with Blood;
// otherwise uses the matching JS fallback so the app works everywhere.

export async function loadValidator() {
  try {
    const res = await fetch("wasm/validator.wasm");
    if (res.ok) {
      const bytes = await res.arrayBuffer();
      const { instance } = await WebAssembly.instantiate(bytes, {});
      return {
        engine: "blood-wasm",
        bricksCollide: (...args) => instance.exports.bricks_collide(...args),
        isSupportedBy: (...args) => instance.exports.is_supported_by(...args),
      };
    }
  } catch (_) {
    // WASM not built yet; fall back seamlessly to JS
  }

  return {
    engine: "js-fallback",
    validateSteps(steps, partSpecs) {
      const boxes = [];
      const warnings = [];
      const STUD = 20;
      const PLATE = 8;

      steps.forEach((stepObj) => {
        stepObj.parts.forEach((p) => {
          const sp = partSpecs[p.part] || { w: 1, d: 2, h: 1 };
          const box = {
            step: stepObj.step,
            part: p.part,
            x: p.pos[0],
            y: -p.pos[1] - (sp.h * PLATE) / 2,
            z: p.pos[2],
            w: sp.w * STUD,
            h: sp.h * PLATE,
            d: sp.d * STUD,
          };
          for (const prev of boxes) {
            const dx = Math.abs(box.x - prev.x) < (box.w + prev.w) * 0.5 - 1.5;
            const dy = Math.abs(box.y - prev.y) < (box.h + prev.h) * 0.5 - 1.5;
            const dz = Math.abs(box.z - prev.z) < (box.d + prev.d) * 0.5 - 1.5;
            if (dx && dy && dz) {
              warnings.push({ type: "collision", step: box.step, withStep: prev.step, part: box.part });
            }
          }
          boxes.push(box);
        });
      });

      return { ok: warnings.length === 0, warnings };
    },
  };
}

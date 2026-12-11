let tempUnit = "F";
let boardWidth = "narrow";

function fmt1(n) {
  return n.toFixed(1);
}

function parseStrictNumber(value, allowNegative = false) {
  const v = String(value).trim();
  const pattern = allowNegative ? /^-?(\d+(\.\d*)?|\.\d+)$/ : /^(\d+(\.\d*)?|\.\d+)$/;
  if (!pattern.test(v)) return NaN;
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : NaN;
}

function setFieldError(id, hasError) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.toggle("error", hasError);
  el.setAttribute("aria-invalid", hasError ? "true" : "false");
}

function clearErrors() {
  ["temperature", "humidity", "woodMoisture", "subfloorMoisture"].forEach(id => {
    setFieldError(id, false);
  });
}

function selectTempUnit(unit) {
  tempUnit = unit;
  const btnF = document.getElementById("btnUnitF");
  const btnC = document.getElementById("btnUnitC");
  const tempInput = document.getElementById("temperature");

  btnF.classList.toggle("active", unit === "F");
  btnC.classList.toggle("active", unit === "C");
  btnF.setAttribute("aria-pressed", unit === "F" ? "true" : "false");
  btnC.setAttribute("aria-pressed", unit === "C" ? "true" : "false");
  tempInput.placeholder = unit === "F" ? "e.g. 70" : "e.g. 21";
}

function selectBoardWidth(width) {
  boardWidth = width;
  const btnNarrow = document.getElementById("btnWidthNarrow");
  const btnWide = document.getElementById("btnWidthWide");
  const widthHint = document.getElementById("widthHint");

  btnNarrow.classList.toggle("active", width === "narrow");
  btnWide.classList.toggle("active", width === "wide");
  btnNarrow.setAttribute("aria-pressed", width === "narrow" ? "true" : "false");
  btnWide.setAttribute("aria-pressed", width === "wide" ? "true" : "false");
  widthHint.textContent = width === "narrow"
    ? "Max allowed wood-to-subfloor difference: 4%"
    : "Max allowed wood-to-subfloor difference: 2%";
}

function calculateHailwoodHorrobinEMC(tempF, rh) {
  const h = rh / 100;
  const W = 330 + 0.452 * tempF + 0.00415 * tempF * tempF;
  const k = 0.791 + 0.000463 * tempF - 0.000000844 * tempF * tempF;
  const k1 = 6.34 + 0.000775 * tempF - 0.0000935 * tempF * tempF;
  const k2 = 1.09 + 0.0284 * tempF - 0.0000904 * tempF * tempF;
  const kh = k * h;

  const term1 = kh / (1 - kh);
  const term2 = (k1 * kh + 2 * k1 * k2 * kh * kh) / (1 + k1 * kh + k1 * k2 * kh * kh);
  return (1800 / W) * (term1 + term2);
}

function evaluateSiteConditions(tempF, rh) {
  const issues = [];
  if (tempF < 60) issues.push("Too cold (< 60°F / 15.5°C)");
  if (tempF > 80) issues.push("Too warm (> 80°F / 26.7°C)");
  if (rh < 30) issues.push("Too dry (< 30% RH)");
  if (rh > 50) issues.push("Too humid (> 50% RH)");

  if (issues.length === 0) {
    return {
      status: "pass",
      badge: "Pass",
      detail: "Within recommended living range (60–80 °F and 30–50% RH)."
    };
  }
  return {
    status: "warn",
    badge: "Warning",
    detail: `Outside recommended living range: ${issues.join(" · ")}.`
  };
}

function evaluateWoodAcclimation(woodMC, emc) {
  const diff = woodMC - emc;
  const absDiff = Math.abs(diff);

  if (absDiff <= 2) {
    return {
      status: "pass",
      badge: "Acclimated",
      detail: `Wood moisture (${fmt1(woodMC)}%) is within ±2.0% of target EMC (${fmt1(absDiff)}% diff).`
    };
  }
  if (woodMC < emc - 2) {
    return {
      status: "warn",
      badge: "Expansion Risk",
      detail: `Wood (${fmt1(woodMC)}%) is ${fmt1(emc - woodMC)}% drier than target EMC — risk of expansion/cupping.`
    };
  }
  return {
    status: "warn",
    badge: "Shrinkage Risk",
    detail: `Wood (${fmt1(woodMC)}%) is ${fmt1(woodMC - emc)}% wetter than target EMC — risk of shrinkage/gapping.`
  };
}

function evaluateSubfloor(woodMC, subfloorMC, widthType) {
  const maxDiff = widthType === "wide" ? 2 : 4;
  const widthLabel = widthType === "wide" ? 'wide (3"+)' : 'narrow (< 3")';
  const absDiff = Math.abs(woodMC - subfloorMC);
  const exceedsDiff = absDiff > maxDiff;
  const exceedsMaxSubfloor = subfloorMC > 12;

  const messages = [];
  if (exceedsDiff) {
    messages.push(`Wood-to-subfloor difference is ${fmt1(absDiff)}%, exceeding the ${maxDiff}% industry standard limit for ${widthLabel} boards.`);
  } else {
    messages.push(`Wood-to-subfloor difference is ${fmt1(absDiff)}% (within the ${maxDiff}% industry standard limit for ${widthLabel} boards).`);
  }

  if (exceedsMaxSubfloor) {
    messages.push(`Subfloor moisture (${fmt1(subfloorMC)}%) exceeds the 12% industry standard maximum.`);
  }

  return {
    status: (exceedsDiff || exceedsMaxSubfloor) ? "warn" : "pass",
    badge: (exceedsDiff || exceedsMaxSubfloor) ? "Warning" : "Pass",
    detail: messages.join(" ")
  };
}

function renderCheckItem(title, check) {
  return `
    <div class="check-item">
      <div class="check-header">
        <span class="check-title">${title}</span>
        <span class="status-badge ${check.status}">${check.badge}</span>
      </div>
      <p class="check-detail">${check.detail}</p>
    </div>
  `;
}

function calculate() {
  clearErrors();
  const resultEl = document.getElementById("result");
  resultEl.innerHTML = "";

  const tempEl = document.getElementById("temperature");
  const rhEl = document.getElementById("humidity");
  const woodEl = document.getElementById("woodMoisture");
  const subfloorEl = document.getElementById("subfloorMoisture");

  const errors = [];

  const tempVal = parseStrictNumber(tempEl.value, true);
  const tempF = tempUnit === "C" ? (tempVal * 9) / 5 + 32 : tempVal;
  if (tempEl.validity.badInput || isNaN(tempVal) || tempF < 0 || tempF > 150) {
    setFieldError("temperature", true);
    errors.push("Temperature is required and must be between 0°F and 150°F (-18°C to 65°C).");
  }

  const rhVal = parseStrictNumber(rhEl.value, false);
  if (rhEl.validity.badInput || isNaN(rhVal) || rhVal < 1 || rhVal > 99) {
    setFieldError("humidity", true);
    errors.push("Relative humidity is required and must be between 1% and 99%.");
  }

  const hasWood = woodEl.value.trim() !== "" || woodEl.validity.badInput;
  const woodVal = hasWood ? parseStrictNumber(woodEl.value, false) : NaN;
  if (hasWood && (woodEl.validity.badInput || isNaN(woodVal) || woodVal <= 0 || woodVal > 100)) {
    setFieldError("woodMoisture", true);
    errors.push("Wood moisture must be a valid percentage between 0.1% and 100%.");
  }

  const hasSubfloor = subfloorEl.value.trim() !== "" || subfloorEl.validity.badInput;
  const subfloorVal = hasSubfloor ? parseStrictNumber(subfloorEl.value, false) : NaN;
  if (hasSubfloor && (subfloorEl.validity.badInput || isNaN(subfloorVal) || subfloorVal <= 0 || subfloorVal > 100)) {
    setFieldError("subfloorMoisture", true);
    errors.push("Wood subfloor moisture must be a valid percentage between 0.1% and 100%.");
  }

  if (errors.length) {
    resultEl.innerHTML = `<div class="error-msg" role="alert">${errors.join("<br>")}</div>`;
    return;
  }

  const emc = calculateHailwoodHorrobinEMC(tempF, rhVal);
  if (!Number.isFinite(emc)) {
    resultEl.innerHTML = `<div class="error-msg" role="alert">Unable to compute EMC with the entered values.</div>`;
    return;
  }

  const siteCheck = evaluateSiteConditions(tempF, rhVal);
  const checksHtml = [renderCheckItem("Jobsite Conditions", siteCheck)];

  if (hasWood) {
    const woodCheck = evaluateWoodAcclimation(woodVal, emc);
    checksHtml.push(renderCheckItem("Wood Acclimation vs. EMC", woodCheck));
  }

  if (hasWood && hasSubfloor) {
    const subfloorCheck = evaluateSubfloor(woodVal, subfloorVal, boardWidth);
    checksHtml.push(renderCheckItem("Wood vs. Subfloor Difference", subfloorCheck));
  } else if (hasSubfloor) {
    const subfloorOnly = subfloorVal > 12
      ? {
          status: "warn",
          badge: "Warning",
          detail: `Subfloor moisture (${fmt1(subfloorVal)}%) exceeds the 12% industry standard maximum. Enter Wood Moisture (%) to check the wood-to-subfloor difference.`
        }
      : {
          status: "info",
          badge: "Note",
          detail: `Subfloor moisture (${fmt1(subfloorVal)}%) is within the 12% maximum. Enter Wood Moisture (%) to verify the wood-to-subfloor difference.`
        };
    checksHtml.push(renderCheckItem("Wood Subfloor Check", subfloorOnly));
  }

  const tempDisplay = tempUnit === "C"
    ? `${fmt1(tempVal)} °C (${fmt1(tempF)} °F)`
    : `${fmt1(tempF)} °F`;

  resultEl.innerHTML = `
    <div class="result-box">
      <div class="result-section-title">Equilibrium Moisture Content</div>
      <div class="result-row">
        <span class="result-label">Target EMC</span>
        <span class="result-value big">${fmt1(emc)}%</span>
      </div>
      <div class="result-row">
        <span class="result-label">Jobsite Environment</span>
        <span class="result-value">${tempDisplay} · ${fmt1(rhVal)}% RH</span>
      </div>

      <div class="result-section-title">Installation Verification</div>
      ${checksHtml.join("")}
    </div>
  `;
}

function resetAll() {
  clearErrors();
  ["temperature", "humidity", "woodMoisture", "subfloorMoisture"].forEach(id => {
    document.getElementById(id).value = "";
  });
  selectTempUnit("F");
  selectBoardWidth("narrow");
  document.getElementById("result").innerHTML = "";
  document.getElementById("temperature").focus();
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("tempUnitGroup").addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-unit]");
    if (!btn) return;
    selectTempUnit(btn.dataset.unit);
  });

  document.getElementById("boardWidthGroup").addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-width]");
    if (!btn) return;
    selectBoardWidth(btn.dataset.width);
  });

  document.getElementById("calcBtn").addEventListener("click", calculate);
  document.getElementById("resetBtn").addEventListener("click", resetAll);
});
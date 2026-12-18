import { eitaaBridge } from "./eitaa.js";

const bridge = eitaaBridge();
const status = document.querySelector("#status");
const home = document.querySelector("#home");
const details = document.querySelector("#details");
const open = document.querySelector("#open");
const back = document.querySelector("#back");
const sdkInfo = document.querySelector("#sdk-info");
const authenticate = document.querySelector("#authenticate");
const authStatus = document.querySelector("#auth-status");
const verifyLaunch = new URLSearchParams(location.search).get("verify") === "1";
let goingBack = false;

function render(focus = false) {
  const internal = history.state?.sdkProbe === true;
  home.hidden = internal;
  details.hidden = !internal;
  bridge.showBack(internal && bridge.hasLaunchData && bridge.hasNativeBack);
  if (focus) {
    if (internal) back.focus();
    else open.focus();
  }
}

function goBack() {
  if (!goingBack && history.state?.sdkProbe === true) {
    goingBack = true;
    history.back();
  }
}

if (bridge.hasLaunchData) {
  status.textContent = "دادهٔ ورود دریافت شد. صفحهٔ داخلی را برای آزمون بازگشت باز کنید.";
} else if (bridge.hasSdk) {
  status.textContent = "SDK بارگیری شد، اما دادهٔ ورود دریافت نشد. این صفحه را از داخل ایتا باز کنید.";
} else {
  status.textContent = "SDK ایتا و دادهٔ ورود دریافت نشد. اتصال را بررسی و صفحه را دوباره باز کنید.";
}

if (bridge.hasSdk) {
  sdkInfo.hidden = false;
  sdkInfo.textContent = `محیط ${bridge.platform ?? "نامشخص"}، نسخهٔ SDK ${bridge.version ?? "نامشخص"}`;
}
authenticate.hidden = !bridge.hasLaunchData || !verifyLaunch;

authenticate.addEventListener("click", async () => {
  if (!verifyLaunch || !bridge.hasLaunchData) return;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);
  authenticate.disabled = true;
  authStatus.hidden = false;
  authStatus.textContent = "در حال بررسی دادهٔ ورود…";
  try {
    await bridge.authenticate({ signal: controller.signal });
    authStatus.textContent = "سرور دادهٔ ورود را تأیید کرد.";
  } catch (error) {
    authStatus.textContent = error.message;
    authenticate.disabled = false;
  } finally {
    clearTimeout(timeout);
  }
});

open.addEventListener("click", () => {
  history.pushState({ sdkProbe: true }, "");
  render(true);
});
back.addEventListener("click", goBack);
window.addEventListener("popstate", () => {
  goingBack = false;
  render(true);
});
bridge.bindBack(goBack);
render();
bridge.ready();

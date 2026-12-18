export function eitaaBridge(webApp = globalThis.Eitaa?.WebApp) {
  const backButton = webApp?.BackButton;
  const hasNativeBack = ["onClick", "offClick", "show", "hide"]
    .every((method) => typeof backButton?.[method] === "function");
  const initData = typeof webApp?.initData === "string" ? webApp.initData : "";

  return {
    hasSdk: Boolean(webApp),
    hasLaunchData: Boolean(initData),
    hasNativeBack,
    platform: typeof webApp?.platform === "string" ? webApp.platform : null,
    version: typeof webApp?.version === "string" ? webApp.version : null,
    ready() {
      if (typeof webApp?.ready === "function") webApp.ready();
    },
    bindBack(handler) {
      if (hasNativeBack) backButton.onClick(handler);
      return () => {
        if (hasNativeBack) backButton.offClick(handler);
      };
    },
    showBack(visible) {
      if (!hasNativeBack) return;
      if (visible) backButton.show();
      else backButton.hide();
    },
    async authenticate({ signal } = {}) {
      if (!initData) throw new Error("دادهٔ ورود ایتا در دسترس نیست.");
      let response;
      try {
        response = await fetch("/api/v1/auth/eitaa", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          cache: "no-store",
          redirect: "error",
          signal,
          body: JSON.stringify({ init_data: initData }),
        });
      } catch {
        if (signal?.aborted) throw new Error("درخواست ورود در زمان تعیین‌شده کامل نشد.");
        throw new Error("ارتباط با سرور برقرار نشد.");
      }
      if ([401, 403, 409].includes(response.status)) {
        throw new Error("سرور ورود را تأیید نکرد. برنامک را دوباره از داخل ایتا باز کنید.");
      }
      if (!response.ok) throw new Error("سرویس ورود پاسخ موفق نداد.");
      const contentType = response.headers.get("Content-Type") ?? "";
      if (response.status !== 204 && !/^application\/json(?:\s*;|$)/i.test(contentType)) {
        throw new Error("پاسخ سرویس ورود در قالب مورد انتظار نبود.");
      }
      return response;
    },
  };
}

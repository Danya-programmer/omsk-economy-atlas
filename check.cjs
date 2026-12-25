const { chromium } = require("playwright");
(async () => {
  let b = await chromium.launch({ channel: "chrome" });
  try {
    for (let width of [1440, 390]) {
      let p = await b.newPage({ viewport: { width, height: 960 } });
      p.on("pageerror", (e) => console.log(e.message.slice(0, 200)));
      await p.goto(process.argv[2] || "http://127.0.0.1:3056/", {
        waitUntil: "networkidle",
      });
      console.log(width, await p.evaluate(() => document.body.scrollWidth));
      await p.screenshot({ path: "test" + width + ".png" });
      await p.getByText("Таблица", { exact: true }).click();
      await p
        .getByText("Вид деятельности", { exact: true })
        .waitFor({ timeout: 2000 });
      await p.getByText("Дороги", { exact: true }).click();
      await p.locator("select").selectOption("27");
      await p.locator("input").last().fill("5508000955");
      console.log(await p.locator(".foot").last().innerText());
    }
  } finally {
    await b.close();
  }
})();


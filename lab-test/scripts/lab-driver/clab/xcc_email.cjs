const H = require('./human_clab.cjs');
(async () => {
  const u = (await H.rows('sys_user', 'user_name=admin', 'sys_id,email', 1))[0]; H.log('email before: ' + (u.email ? 'set' : 'empty'));
  const { browser, page } = await H.openBrowser();
  await page.goto(`${H.BASE}/sys_user.do?sys_id=${u.sys_id}`, { waitUntil: 'load', timeout: 90000 }); await page.waitForTimeout(10000);
  await page.evaluate(() => g_form.setValue('email', 'demouser@wdfdemo.onmicrosoft.com')); await page.locator('#sysverb_update').first().click({ timeout: 20000 }); await page.waitForTimeout(10000);
  H.log('email after set: ' + ((await H.rows('sys_user', 'sys_id=' + u.sys_id, 'email', 1))[0].email === 'demouser@wdfdemo.onmicrosoft.com'));
  await browser.close();
})();

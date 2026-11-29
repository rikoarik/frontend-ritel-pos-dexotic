import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
const [phase = 'before', baseURL = 'http://127.0.0.1:4176'] = process.argv.slice(2)
const root = resolve('../02-frontend/platform-parity/services')
const cases = [
 ['ui-pl-10','audit'],['ui-pl-10-detail','audit','Detail'],['ui-pl-11','account'],
 ['ui-pl-14','features'],['ui-pl-14-proposal','features','Paket & Langganan (Proposal)'],
 ['ui-pl-15','ai/config'],['ui-pl-15-history','ai/config','Uji Koneksi & Riwayat AI'],
 ['ui-pl-16','ai/usage'],['ui-pl-17','analytics'],['ui-pl-18','support'],
 ['ui-pl-19','health'],['ui-pl-19-incident','health','Kelola Insiden & Pemulihan'],
 ['ui-pl-20','announcements'],['ui-pl-21','security'],['ui-pl-22','settings'],['ui-pl-22-maintenance','settings','Mode Pemeliharaan'],
 ['ui-pl-17-mobile','analytics',null,390,844],['ui-pl-17-tablet','analytics',null,1024,768],
 ['ui-pl-18-mobile','support',null,390,844],['ui-pl-19-mobile','health',null,390,844],['ui-pl-19-mobile-small','health',null,360,800],
]
await mkdir(resolve(root,phase),{recursive:true})
const browser=await chromium.launch()
const results=[]
try {
 for(const [id,route,button,width=1440,height=900] of cases){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'})
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto(`${baseURL}/platform/${route}`)
  await page.getByLabel('Email').fill('bagus@platform.test');await page.getByLabel('Kata sandi',{exact:true}).fill('Ritel-Demo-2026')
  await page.getByRole('button',{name:'Masuk',exact:true}).click();await page.locator('h1').first().waitFor()
  if(button) await page.getByRole('button',{name:button,exact:true}).first().click()
  await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(100)
  await page.screenshot({path:resolve(root,phase,`${id}.png`),animations:'disabled'})
  results.push({id,route:`/platform/${route}`,width,height,state:button??'default',errors,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)})
  await context.close()
 }
}finally{await browser.close()}
await writeFile(resolve(root,`${phase}-results.json`),JSON.stringify(results,null,2))
console.log(JSON.stringify(results))
if(results.some(r=>r.errors.length||r.overflow))process.exitCode=1

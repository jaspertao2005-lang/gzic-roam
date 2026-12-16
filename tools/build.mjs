import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
const read = f=>readFileSync(f,'utf8')
mkdirSync('.work',{recursive:true})
const exe = process.env.ESBUILD || (existsSync('.work/bin/esbuild.exe') ? resolve('.work/bin/esbuild.exe') : null)
if(exe)execFileSync(exe,['src/main.js','--bundle','--loader:.webp=dataurl','--loader:.dat=base64','--target=es2020','--minify','--charset=utf8','--legal-comments=none','--outfile=.work/game.js'],{stdio:'inherit'})
else {
 const {build}=await import('esbuild')
 await build({entryPoints:['src/main.js'],bundle:true,loader:{'.webp':'dataurl','.dat':'base64'},target:'es2020',minify:true,charset:'utf8',legalComments:'none',outfile:'.work/game.js'})
}
const license=read('node_modules/three/LICENSE')
const html=read('src/index.html').replace('/*STYLE*/',()=>read('src/ui.css')).replace('/*GAME*/',()=>('/*!\n'+license+'\n*/\n'+read('.work/game.js').replaceAll('</script','<\\/script')))
writeFileSync('index.html',html)
writeFileSync('English.html',html.replace('<html lang="zh-CN">','<html lang="en">'))
function launcher(file){
 return String.raw`@echo off
setlocal DisableDelayedExpansion
set "game=%~dp0${file}"
set "profile=%LOCALAPPDATA%\SCUT-GZIC\Roam"
set "exe="
for %%A in ("%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe") do if not defined exe if exist "%%~A" set "exe=%%~A"
if not exist "%game%" (
 echo Missing %~dp0${file}
 pause
 exit /b 1
)
if not defined exe (
 start "" "%game%"
 exit /b 0
)
start "" "%exe%" --force-high-performance-gpu --user-data-dir="%profile%" --no-first-run --no-default-browser-check --disable-sync --start-maximized --new-window "file:///%game:\=/%?gpu=1"
endlocal
`.replace(/\r?\n/g,'\r\n')
}
writeFileSync('独显启动.cmd',launcher('index.html'))
writeFileSync('Play English.cmd',launcher('English.html'))
console.log('index.html  '+(Buffer.byteLength(html)/1024).toFixed(0)+' KB  |  GZIC ROAM')


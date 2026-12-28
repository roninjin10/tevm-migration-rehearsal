import {build} from 'esbuild'
import fs from 'node:fs'
fs.rmSync('dist',{force:true,recursive:true})
fs.cpSync('public','dist',{recursive:true})
for(const name of ['inter','manrope']) fs.copyFileSync('node_modules/@fontsource-variable/'+name+'/files/'+name+'-latin-wght-normal.woff2','dist/'+name+'.woff2')
await build({entryPoints:['src/worker.mjs','src/app.mjs'],bundle:true,platform:'browser',target:'es2022',minify:true,outdir:'dist',logLevel:'info',define:{global:'globalThis','process.env.NODE_ENV':'"production"'},inject:['src/shims.mjs']})

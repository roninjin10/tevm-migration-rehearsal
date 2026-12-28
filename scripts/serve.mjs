import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import {pathToFileURL} from 'node:url'
export function serve(port=0) {
  const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml'}
  const server=createServer(async(req,res)=>{
    try{
      const file=req.url.split('?')[0].replace(/^\/$/,'/index.html')
      if(!/^\/[a-z0-9.-]+$/i.test(file)||!mime[extname(file)])throw Error()
      const body=await readFile('dist'+file)
      res.writeHead(200,{'content-type':mime[extname(file)],'cache-control':'no-cache'}).end(body)
    }catch{res.writeHead(404).end('Not found')}
  })
  return new Promise(resolve=>server.listen(port,'127.0.0.1',()=>resolve(server)))
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const server=await serve(Number(process.env.PORT||4173))
  console.log('Relay running at http://127.0.0.1:'+server.address().port)
}

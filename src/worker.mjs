import {rehearse} from './engine.mjs'
let pause=false,started=false
onmessage=async({data})=>{
  if(data.type==='pause'){pause=true;return}
  if(started)return
  started=true
  try {
    const result=await rehearse(data.plan,{cursor:data.cursor,rewind:data.rewind,stop:()=>pause,checkpoint:()=>new Promise(resolve=>setTimeout(resolve,0)),notify:progress=>postMessage({progress})})
    postMessage({result})
  }catch(e){
    postMessage({error:String(e.message).slice(0,320)})
  }
}

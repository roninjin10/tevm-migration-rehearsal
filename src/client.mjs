import {createMemoryClient} from '@tevm/memory-client'
import {encodeFunctionData,decodeFunctionResult} from 'viem'
import fixture from './fixtures.json' with {type:'json'}

export const target = '0x000000000000000000000000000000000000d0e5'
const operator = '0x000000000000000000000000000000000000b055'
export async function createSeason(version) {
  const {abi,code}=fixture['SeasonV'+version]
  const client = createMemoryClient({miningConfig:{type:'auto'}})
  await client.tevmSetAccount({address:target,deployedBytecode:code})
  await client.tevmSetAccount({address:operator,balance:10n**24n})
  const encode=(functionName,args)=>encodeFunctionData({abi,functionName,args})
  async function read(functionName,args=[],from=operator){
    const data=await client.request({method:'eth_call',params:[{from,to:target,data:encode(functionName,args)},'latest']},{retryCount:0})
    return decodeFunctionResult({data,abi,functionName})
  }
  async function write(functionName,args){
    const tx=await client.tevmCall({from:operator,to:target,data:encode(functionName,args),gasLimit:15000000n,addToBlockchain:true})
    const receipt=await client.getTransactionReceipt({hash:tx.txHash})
    if (receipt.status!=='success') throw Error('Reverted '+functionName)
    return {action:functionName,hash:receipt.transactionHash,block:String(receipt.blockNumber),gas:String(receipt.gasUsed),status:receipt.status,logs:receipt.logs.length}
  }
  return {read,write}
}

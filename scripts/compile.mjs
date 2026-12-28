import solc from 'solc'
import fs from 'node:fs'
const source = fs.readFileSync('contracts/Season.sol', 'utf8')
const input = {language:'Solidity', sources:{'Season.sol':{content:source}},settings:{
  evmVersion:'cancun', optimizer:{enabled:true,runs:200},
  outputSelection:{'*':{'*':['abi','evm.deployedBytecode.object']}}
}}
const output=JSON.parse(solc.compile(JSON.stringify(input)))
if(output.errors?.length) throw Error(output.errors.map(e=>e.formattedMessage).join('\n'))
const data = {compiler:solc.version()}
for(const name of ['SeasonV1','SeasonV2']){
  const {abi,evm}=output.contracts['Season.sol'][name]
  data[name]={abi,code:'0x'+evm.deployedBytecode.object}
}
const target='src/fixtures.json'
const bytes=JSON.stringify(data,null,2)+'\n'
if(process.argv.includes('--check')){
  if(fs.readFileSync(target,'utf8')!==bytes) throw Error('Fixture mismatch. Run npm run compile.')
}else fs.writeFileSync(target,bytes)
console.log('Verified Solidity fixtures',data.compiler)

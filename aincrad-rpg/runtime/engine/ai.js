/* Public façade for the source-derived module 9 Beam Search planner mixed into CombatEngine. */
export class BeamSearchAI {
  constructor(engine,{maxStepsPerRound=64}={}){if(!engine)throw new TypeError('BeamSearchAI requires a CombatEngine');this.engine=engine;this.maxStepsPerRound=maxStepsPerRound;}
  activeUnit(){
    const state=this.engine._场
    return state.单位.find(u=>u.出场称呼===state.当前行动者)
  }
  planCurrent(){
    const e=this.engine,u=this.activeUnit(),prior=e._试算保护
    if(!u||e._场.阶段!=='行动中'||u.操控==='是')return null
    e._试算保护=true
    try{return e._AI规划(u)}finally{e._试算保护=prior}
  }
  prepareStep(){return {version:this.engine._AI版本(),plan:this.planCurrent()}}
  step(ticket){return this.engine.执行AI动作(ticket)}
  async runRound({onStep=null,delay=0,signal}={}){
    const start=this.engine._场.轮次,results=[]
    if(this.running)return {results,state:this.engine.获取状态()}
    this.running=true
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,Math.max(16,ms)))
    try{
      for(let i=0;i<this.maxStepsPerRound;i++){
        await wait(16)
        const s=this.engine._场
        if(signal?.aborted||s.结束||s.等待正文||s.轮次!==start||this.activeUnit()?.操控==='是')break
        const ticket=this.prepareStep()
        await wait(16)
        if(signal?.aborted)break
        const result=this.step(ticket)
        results.push(result)
        await onStep?.(result)
        await wait(delay)
        if(!result.成功||signal?.aborted||this.engine._场.轮次!==start)break
      }
      return {results,state:this.engine.获取状态()}
    }finally{this.running=false}
  }
  async runBattle({maxRounds=30,onStep=null,delay=0}={}){const results=[];for(let round=0;round<maxRounds;round++){const before=this.engine.获取状态();if(before.结束)break;const run=await this.runRound({onStep,delay});results.push(...run.results);if(run.state.结束)break;if(run.state.轮次===before.轮次)break;}return {results,state:this.engine.获取状态()};}
}
export default BeamSearchAI;

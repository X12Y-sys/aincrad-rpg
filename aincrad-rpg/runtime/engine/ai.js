/* Public façade for the source-derived module 9 Beam Search planner mixed into CombatEngine. */
export class BeamSearchAI {
  constructor(engine,{maxStepsPerRound=64}={}){if(!engine)throw new TypeError('BeamSearchAI requires a CombatEngine');this.engine=engine;this.maxStepsPerRound=maxStepsPerRound;}
  activeUnit(){const state=this.engine.获取状态();return this.engine._场?.单位?.find(u=>u.出场称呼===state.当前行动者)||null;}
  planCurrent(){const unit=this.activeUnit();if(!unit)return null;if(typeof this.engine._AI规划!=='function')throw new Error('Engine does not expose the module-9 planner');return this.engine._AI规划(unit);}
  step(){return this.engine.执行AI动作();}
  async runRound({onStep=null,delay=0}={}){const start=this.engine.获取状态().轮次,results=[];for(let i=0;i<this.maxStepsPerRound;i++){const s=this.engine.获取状态();if(s.结束||s.轮次!==start)break;const result=this.step();results.push(result);if(onStep){const stepResult=onStep(result);if(stepResult&&typeof stepResult.then==='function')await stepResult;}if(!result.成功)break;if(delay)await new Promise(resolve=>setTimeout(resolve,delay));}return {results,state:this.engine.获取状态()};}
  async runBattle({maxRounds=30,onStep=null,delay=0}={}){const results=[];for(let round=0;round<maxRounds;round++){const before=this.engine.获取状态();if(before.结束)break;const run=await this.runRound({onStep,delay});results.push(...run.results);if(run.state.结束)break;if(run.state.轮次===before.轮次)break;}return {results,state:this.engine.获取状态()};}
}
export default BeamSearchAI;

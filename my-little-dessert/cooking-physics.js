(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.CookingPhysics = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, value));
  const round = value => Math.round(clamp(value));
  const valid = samples => Array.isArray(samples) ? samples.filter(p => Number.isFinite(p?.x) && Number.isFinite(p?.z) && Number.isFinite(p?.t)) : [];
  const angleDelta = (a, b) => {
    let value = b - a;
    while (value > Math.PI) value -= Math.PI * 2;
    while (value < -Math.PI) value += Math.PI * 2;
    return value;
  };

  function scoreWhisk(input) {
    const samples = valid(input);
    if (samples.length < 3) return { progress:0, accuracy:0, speed:0, score:0, rotations:0 };
    let path = 0, angular = 0, signedAngular = 0, tangentTotal = 0, tangentCount = 0;
    const radii = samples.map(p => Math.hypot(p.x, p.z));
    for (let i = 1; i < samples.length; i++) {
      const a=samples[i-1],b=samples[i],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
      if (d < .0001) continue;
      path += d;
      const turn=angleDelta(Math.atan2(a.z,a.x),Math.atan2(b.z,b.x));angular+=Math.abs(turn);signedAngular+=turn;
      const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,r=Math.hypot(mx,mz);
      if(r>.05){tangentTotal+=Math.abs(mx*dz-mz*dx)/(r*d);tangentCount++}
    }
    const mean=radii.reduce((a,b)=>a+b,0)/radii.length;
    const deviation=Math.sqrt(radii.reduce((sum,r)=>sum+(r-mean)**2,0)/radii.length);
    const radiusScore=clamp(100-(deviation/Math.max(mean,.01))*170);
    const tangentScore=clamp((tangentTotal/Math.max(1,tangentCount))*100);
    const directionScore=clamp(Math.abs(signedAngular)/Math.max(angular,.001)*100);
    const accuracy=radiusScore*.35+tangentScore*.35+directionScore*.3;
    const duration=Math.max(.1,(samples.at(-1).t-samples[0].t)/1000),velocity=path/duration;
    const speedScore=clamp(100-Math.abs(velocity-5.5)/5.5*82);
    const rotations=angular/(Math.PI*2),progress=clamp(rotations/4.5*100*(accuracy/100),0,110),overPenalty=clamp((rotations-6)*14,0,45);
    return {progress:round(progress),accuracy:round(accuracy),speed:round(speedScore),score:round(accuracy*.5+speedScore*.25+Math.min(progress,100)*.25-overPenalty),rotations:+rotations.toFixed(2),overworked:rotations>6};
  }

  function scoreRolling(input) {
    const samples=valid(input);
    if(samples.length<3)return {progress:0,pressure:0,direction:0,speed:0,score:0,strokes:0,thickness:1};
    let path=0,zPath=0,strokes=0,lastDirection=0,pressureTotal=0,pressureCount=0;
    for(let i=1;i<samples.length;i++){
      const a=samples[i-1],b=samples[i],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);path+=d;zPath+=Math.abs(dz);
      const direction=Math.abs(dz)>.015?Math.sign(dz):lastDirection;if(lastDirection&&direction&&direction!==lastDirection)strokes++;if(direction)lastDirection=direction;
      const pressure=Number.isFinite(b.pressure)?b.pressure:.5;pressureTotal+=pressure;pressureCount++;
    }
    const avgPressure=pressureTotal/Math.max(1,pressureCount),pressureScore=clamp(100-Math.abs(avgPressure-.5)*205);
    const directionScore=clamp(zPath/Math.max(path,.001)*100);
    const duration=Math.max(.1,(samples.at(-1).t-samples[0].t)/1000),velocity=path/duration,speedScore=clamp(100-Math.abs(velocity-5.2)/5.2*75);
    const progress=clamp(Math.min(path/28,strokes/7)*100,0,110),thickness=clamp(1-path/52,.25,1),thicknessScore=clamp(100-Math.abs(thickness-.38)*240);
    return {progress:round(progress),pressure:round(pressureScore),direction:round(directionScore),speed:round(speedScore),score:round(progress*.25+pressureScore*.22+directionScore*.2+speedScore*.15+thicknessScore*.18),strokes,thickness:+thickness.toFixed(2)};
  }

  function scorePiping(input) {
    const points=Array.isArray(input)?input.filter(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)):[];
    if(!points.length)return {progress:0,coverage:0,balance:0,inside:0,score:0,dollops:0};
    const bins=new Set(),angles=[];let positionTotal=0,insideCount=0;
    for(const p of points){const r=Math.hypot(p.x,p.z),a=(Math.atan2(p.z,p.x)+Math.PI*2)%(Math.PI*2);angles.push(a);bins.add(Math.round(a/(Math.PI*2)*12)%12);if(r<=1.15)insideCount++;positionTotal+=clamp(100-Math.abs(r-.78)*150)}
    angles.sort((a,b)=>a-b);const gaps=angles.map((a,i)=>((angles[(i+1)%angles.length]-(a)||0)+Math.PI*2)%(Math.PI*2));const ideal=Math.PI*2/angles.length;
    const gapError=gaps.reduce((sum,g)=>sum+Math.abs(g-ideal),0)/Math.max(1,gaps.length);const balance=clamp(100-gapError/Math.max(ideal,.01)*72);
    const coverage=clamp(bins.size/12*100),inside=insideCount/points.length*100,position=positionTotal/points.length,progress=coverage;
    return {progress:round(progress),coverage:round(coverage),balance:round(balance),inside:round(inside),score:round(coverage*.35+position*.25+balance*.2+inside*.2),dollops:points.length};
  }

  function scoreEggCrack(input = {}) {
    const distance=Number.isFinite(input.distance)?input.distance:9,speed=Number.isFinite(input.speed)?input.speed:0,shellPieces=Math.max(0,input.shellPieces||0);
    const aim=clamp(100-distance*95),force=clamp(100-Math.abs(speed-2.4)*25),shell=clamp(100-shellPieces*28);
    return {progress:speed>=1.2?100:round(speed/1.2*100),aim:round(aim),force:round(force),shell:round(shell),score:round(aim*.42+force*.36+shell*.22),ready:speed>=1.2&&distance<.75};
  }

  function scoreMeasure(target, amount) {
    target=Math.max(1,Number(target)||100);amount=Math.max(0,Number(amount)||0);const error=Math.abs(amount-target)/target;
    return {progress:round(amount/target*100),amount:+amount.toFixed(1),accuracy:round(100-error*130),score:round(100-error*130),ready:amount>=target*.78};
  }

  function scorePour(input = {}) {
    const amount=clamp(input.amount||0),center=clamp(100-(input.centerError||0)*75),spill=clamp(100-(input.spill||0)*3);
    return {progress:round(amount),center:round(center),spill:round(spill),score:round(amount*.42+center*.34+spill*.24),ready:amount>=82};
  }

  function scoreOven(input = {}) {
    const temperature=Number(input.temperature)||0,elapsed=Math.max(0,Number(input.elapsed)||0),targetTime=Math.max(1,Number(input.targetTime)||30);
    const heat=clamp(100-Math.abs(temperature-180)*1.7),timing=clamp(100-Math.abs(elapsed-targetTime)/targetTime*155);
    return {progress:round(elapsed/targetTime*100),heat:round(heat),timing:round(timing),score:round(heat*.52+timing*.48),ready:elapsed>=targetTime*.72};
  }

  function scoreSpread(input = {}) {
    const coverage=clamp(input.coverage||0),evenness=clamp(input.evenness||0);
    return {progress:round(coverage),coverage:round(coverage),evenness:round(evenness),score:round(coverage*.58+evenness*.42),ready:coverage>=75};
  }

  function scoreTopping(input) {
    const points=Array.isArray(input)?input.filter(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)):[];
    if(!points.length)return {progress:0,balance:0,inside:0,score:0,count:0,ready:false};
    const base=scorePiping(points),countScore=clamp(points.length/8*100);
    return {progress:round(countScore),balance:base.balance,inside:base.inside,score:round(countScore*.3+base.balance*.35+base.inside*.35),count:points.length,ready:points.length>=6};
  }

  return {scoreWhisk,scoreRolling,scorePiping,scoreEggCrack,scoreMeasure,scorePour,scoreOven,scoreSpread,scoreTopping};
});

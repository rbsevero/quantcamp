// Pure, dependency-free analytics for the QuantCamp Research Lab.
export function sampleMean(values){return values.reduce((a,b)=>a+b,0)/values.length;}
export function sampleStd(values){if(values.length<2)return 0;const m=sampleMean(values);return Math.sqrt(values.reduce((s,x)=>s+(x-m)**2,0)/(values.length-1));}
export function quantile(values,p){if(!values.length)return NaN;const x=[...values].sort((a,b)=>a-b),h=(x.length-1)*p,lo=Math.floor(h),hi=Math.ceil(h);return x[lo]+(x[hi]-x[lo])*(h-lo);}
export function calculateReturnRisk(prices,periods=252){
 const clean=prices.map(Number).filter(Number.isFinite);if(clean.length<3||clean.some(x=>x<=0))throw new Error('At least three positive, finite prices are required.');
 const simple=clean.slice(1).map((p,i)=>p/clean[i]-1),log=clean.slice(1).map((p,i)=>Math.log(p/clean[i]));
 const mean=sampleMean(simple),vol=sampleStd(simple),q05=quantile(simple,.05),wealth=[1];simple.forEach(r=>wealth.push(wealth.at(-1)*(1+r)));
 let peak=wealth[0],maxDrawdown=0;const drawdowns=wealth.map(w=>{peak=Math.max(peak,w);const dd=w/peak-1;maxDrawdown=Math.min(maxDrawdown,dd);return dd;});
 const downside=Math.sqrt(simple.reduce((s,r)=>s+Math.min(r,0)**2,0)/simple.length);
 const rollingVol=simple.map((_,i)=>i>=20?sampleStd(simple.slice(i-20,i+1))*Math.sqrt(periods):null);
 const movingAverage=clean.map((_,i)=>i>=19?sampleMean(clean.slice(i-19,i+1)):null);
 return {observations:simple.length, simple,log,wealth,drawdowns,rollingVol,movingAverage,meanDaily:mean,annualizedReturn:mean*periods,annualizedVolatility:vol*Math.sqrt(periods),downsideDeviation:downside*Math.sqrt(periods),historicalVaR95:-q05,expectedShortfall95:-(sampleMean(simple.filter(r=>r<=q05))),maxDrawdown,finalWealth:wealth.at(-1),bestDay:Math.max(...simple),worstDay:Math.min(...simple),periods};
}
export function dataQuality(rows,headers){const missing=rows.reduce((n,r)=>n+headers.filter(h=>r[h]===''||r[h]==null).length,0);const key=headers.includes('date')?'date':headers[0];const seen=new Set();let duplicates=0;for(const r of rows){const v=r[key];if(seen.has(v))duplicates++;seen.add(v);}return {rows:rows.length,missingCells:missing,duplicateKeys:duplicates,key};}

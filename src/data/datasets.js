// Deterministic synthetic datasets for reproducible QuantCamp exercises.
const round = (x, digits=6) => Number(x.toFixed(digits));
function marketRows() {
  const rows = ['date,asset_a,asset_b,asset_c,volume_a,volume_b,volume_c'];
  let a=100,b=80,c=55;
  for(let i=0;i<252;i++){
    const shockA=Math.sin(i*1.71)*0.008+Math.cos(i*.31)*.003;
    const shockB=.55*shockA+Math.sin(i*.83)*.006;
    const shockC=Math.cos(i*.47)*.009-.0001;
    a*=1+.00025+shockA; b*=1+.00015+shockB; c*=1+.0003+shockC;
    const date=new Date(Date.UTC(2024,0,1+i)).toISOString().slice(0,10);
    rows.push([date,round(a),round(b),round(c),Math.round(900000+Math.abs(Math.sin(i))*350000),Math.round(700000+Math.abs(Math.cos(i*.7))*280000),Math.round(1100000+Math.abs(Math.sin(i*.4))*420000)].join(','));
  }
  return rows.join('\n');
}
function factorRows(){
 const rows=['date,asset_return,market,size,value'];
 for(let i=0;i<252;i++){const m=Math.sin(i*.37)*.012+Math.cos(i*.11)*.004,s=Math.cos(i*.23)*.006,v=Math.sin(i*.17)*.005;const e=Math.sin(i*1.93)*.008;const r=.0002+1.1*m+.25*s-.18*v+e;const date=new Date(Date.UTC(2024,0,1+i)).toISOString().slice(0,10);rows.push([date,round(r),round(m),round(s),round(v)].join(','));}
 return rows.join('\n');
}
function tradesRows(){
 const rows=['trade_id,side,quantity,arrival_price,fill_price,commission,slippage_bps'];
 for(let i=1;i<=120;i++){const side=i%2?'BUY':'SELL',q=100+(i*37)%900,arrival=50+Math.sin(i*.19)*8,slip=2+(i%9)*.65,fill=arrival*(1+(side==='BUY'?1:-1)*slip/10000),commission=q*fill*.0005;rows.push([i,side,q,round(arrival),round(fill),round(commission),round(slip,3)].join(','));}
 return rows.join('\n');
}
export const datasets=[
 {id:'market-prices',name:'Synthetic Multi-Asset Daily Prices',category:'Time series',rows:252,filename:'quantcamp-synthetic-market-prices.csv',description:'Three synthetic adjusted-price series with volume columns. Useful for returns, momentum, volatility, correlation, and portfolio analysis.',columns:['date','asset_a','asset_b','asset_c','volume_a','volume_b','volume_c'],csv:marketRows()},
 {id:'factor-returns',name:'Synthetic Factor Returns',category:'Asset pricing',rows:252,filename:'quantcamp-synthetic-factor-returns.csv',description:'One synthetic asset-return series and three factor series. Useful for OLS, exposure estimation, residual analysis, and rolling regressions.',columns:['date','asset_return','market','size','value'],csv:factorRows()},
 {id:'execution-trades',name:'Synthetic Execution Trade Log',category:'Market microstructure',rows:120,filename:'quantcamp-synthetic-execution-trades.csv',description:'Synthetic order-side, quantity, arrival-price, fill-price, commission, and slippage observations for execution-cost analysis.',columns:['trade_id','side','quantity','arrival_price','fill_price','commission','slippage_bps'],csv:tradesRows()}
];
export function getDataset(id){return datasets.find(item=>item.id===id);}

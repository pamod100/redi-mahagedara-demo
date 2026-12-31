import {test} from 'node:test';
import assert from 'node:assert/strict';
import {seed,validState,available,reserved,advance,cancel,total,paid,balance,stats,refFor} from '../lib/store.ts';
test('sample state is valid and all outstanding and available values are nonnegative',()=>{
 const s=seed();assert(validState(s));assert(s.products.every(p=>available(s,p)>=0));assert(s.orders.every(o=>balance(o)>=0));
 const monthly=stats(s,{mode:'Monthly',date:'2026-12-31'});
 const yearly=stats(s,{mode:'Yearly',date:'2026-01-01'});
 assert(yearly.sales>monthly.sales);assert.equal(monthly.profit,Math.round((monthly.recognized-monthly.cost-monthly.expenses)*100)/100);
});
test('order reserves stock and dispatch deducts the same physical quantity',()=>{
 let s=seed();const p=s.products[0];const oldAvail=available(s,p);const oldReserved=reserved(s,p.id);
 const o={id:'test-1',ref:refFor(s),date:'2026-12-31',customer:'Test',phone:'',district:'Demo',address:'Demo',channel:'WhatsApp',method:'Bank transfer',status:'New',lines:[{productId:p.id,name:p.name,sku:p.sku,unit:p.unit,quantity:2.5,price:p.price,cost:p.cost}],delivery:350,discount:0,payments:[{id:'payment-1',date:'2026-12-31',amount:500,type:'Received',method:'Bank transfer'}],courier:'',tracking:'',note:''};
 s={...s,orders:[...s.orders,o]};assert(validState(s));assert.equal(reserved(s,p.id),oldReserved+2.5);assert.equal(available(s,p),oldAvail-2.5);
 assert.equal(total(o),1900);assert.equal(balance(o),1400);
 s=advance(s,o.id,'Confirmed');s=advance(s,o.id,'Packed');assert.throws(()=>advance(s,o.id,'Dispatched'));
 s={...s,orders:s.orders.map(x=>x.id===o.id?{...x,courier:'Demo courier',tracking:'DEMO-123'}:x)};
 s=advance(s,o.id,'Dispatched');const p2=s.products.find(x=>x.id===p.id);assert.equal(p2.stock,p.stock-2.5);assert.equal(reserved(s,p.id),oldReserved);assert.equal(available(s,p2),oldAvail-2.5);assert(validState(s));s=advance(s,o.id,'Delivered');assert.equal(s.orders.find(x=>x.id===o.id).status,'Delivered');
 assert.throws(()=>cancel(s,o.id,'2026-12-31'));
});
test('cancel before dispatch releases reservations and records full demonstration refund',()=>{
 const s=seed();const o=s.orders.find(x=>x.status==='Confirmed');const p=s.products.find(p=>p.id===o.lines[0].productId);const avail=available(s,p);assert(paid(o)>0);
 const next=cancel(s,o.id,'2026-12-31');const changed=next.orders.find(x=>x.id===o.id);assert.equal(changed.status,'Cancelled');assert.equal(paid(changed),0);assert.equal(balance(changed),0);assert.equal(available(next,p),avail+o.lines[0].quantity);assert(validState(next));
});

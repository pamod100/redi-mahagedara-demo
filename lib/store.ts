export const STATUSES = ['New','Confirmed','Packed','Dispatched','Delivered','Cancelled'] as const;
export type Status = typeof STATUSES[number];
export const CHANNELS = ['WhatsApp','Facebook','Instagram','Other online'] as const;
export type Channel = typeof CHANNELS[number];
export const METHODS = ['Bank transfer','Cash on delivery'] as const;
export type Method = typeof METHODS[number];
export const CATEGORIES = ['Cotton','Linen','Chiffon','Rayon','Silk','Crepe','Other'];
export type Product = {id:string;sku:string;name:string;category:string;unit:'m'|'yd';stock:number;price:number;cost:number};
export type Line = {productId:string;name:string;sku:string;quantity:number;unit:'m'|'yd';price:number;cost:number};
export type Payment = {id:string;date:string;amount:number;type:'Received'|'Refund';method:Method};
export type Order = {id:string;ref:string;date:string;customer:string;phone:string;district:string;address:string;channel:Channel;method:Method;status:Status;lines:Line[];delivery:number;discount:number;payments:Payment[];courier:string;tracking:string;note:string};
export type Expense={id:string;date:string;category:string;description:string;amount:number};
export type State={schema:1;products:Product[];orders:Order[];expenses:Expense[]};
export type Filter={mode:'All time'|'Daily'|'Monthly'|'Yearly';date:string};
export const KEY='dopmin-redi-mahagedara-demo-v1';
export const round=(n:number)=>Math.round((n+Number.EPSILON)*100)/100;
export const fmt=(n:number)=>new Intl.NumberFormat('en-LK',{maximumFractionDigits:2}).format(n);
export const money=(n:number)=>'LKR '+fmt(round(n));
export const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Colombo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export const uid=()=>typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
export const pretty=(d:string)=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
export const isActive=(s:Status)=>['New','Confirmed','Packed'].includes(s);
export const subtotal=(o:Pick<Order,'lines'>)=>round(o.lines.reduce((s,l)=>s+round(l.quantity*l.price),0));
export const total=(o:Pick<Order,'lines'|'delivery'|'discount'>)=>round(subtotal(o)+o.delivery-o.discount);
export const paid=(o:Order)=>round(o.payments.reduce((s,p)=>s+(p.type==='Received'?p.amount:-p.amount),0));
export const balance=(o:Order)=>o.status==='Cancelled'?0:Math.max(0,round(total(o)-paid(o)));
export const reserved=(s:State,id:string)=>round(s.orders.filter(o=>isActive(o.status)).flatMap(o=>o.lines).filter(l=>l.productId===id).reduce((a,l)=>a+l.quantity,0));
export const available=(s:State,p:Product)=>round(p.stock-reserved(s,p.id));
export const inPeriod=(d:string,f:Filter)=>f.mode==='All time'||(f.mode==='Daily'?d===f.date:f.mode==='Monthly'?d.slice(0,7)===f.date.slice(0,7):d.slice(0,4)===f.date.slice(0,4));
export const periodName=(f:Filter)=>f.mode==='All time'?'All time':f.mode==='Daily'?pretty(f.date):f.mode==='Monthly'?new Date(f.date.slice(0,7)+'-02T12:00:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'}):f.date.slice(0,4);
export const refFor=(s:State)=>'RM-'+String(Math.max(1000,...s.orders.map(o=>Number(o.ref.replace('RM-',''))||0))+1);
export function stats(s:State,f:Filter){
 const orders=s.orders.filter(o=>inPeriod(o.date,f)&&o.status!=='Cancelled');
 const sales=round(orders.reduce((a,o)=>a+total(o),0));
 const receipts=round(s.orders.flatMap(o=>o.payments).filter(p=>inPeriod(p.date,f)).reduce((n,p)=>n+(p.type==='Received'?p.amount:-p.amount),0));
 const expenses=round(s.expenses.filter(e=>inPeriod(e.date,f)).reduce((n,e)=>n+e.amount,0));
 const outstanding=round(orders.reduce((n,o)=>n+balance(o),0));
 const delivered=orders.filter(o=>o.status==='Delivered');
 const recognized=round(delivered.reduce((a,o)=>a+total(o),0));
 const cost=round(delivered.reduce((sum,o)=>sum+o.lines.reduce((n,l)=>n+l.cost*l.quantity,0),0));
 return {orders,sales,receipts,expenses,outstanding,recognized,cost,profit:round(recognized-cost-expenses),delivered:delivered.length};
}
export function advance(s:State,id:string,status:Status):State{
 const o=s.orders.find(o=>o.id===id);if(!o)throw Error('Order not found.');
 const next:Partial<Record<Status,Status>>={New:'Confirmed',Confirmed:'Packed',Packed:'Dispatched',Dispatched:'Delivered'};
 if(next[o.status]!==status)throw Error('This status change is not allowed.');
 let products=s.products;
 if(status==='Dispatched'){
  if(!o.courier.trim()||!o.tracking.trim())throw Error('Enter courier and tracking reference before dispatch.');
  products=products.map(p=>{const qty=round(o.lines.filter(l=>l.productId===p.id).reduce((n,l)=>n+l.quantity,0));if(qty>p.stock)throw Error('Insufficient stock to dispatch.');return qty?{...p,stock:round(p.stock-qty)}:p;});
 }
 return {...s,products,orders:s.orders.map(x=>x.id===id?{...x,status}:x)};
}
export function cancel(s:State,id:string,date:string):State{
 const o=s.orders.find(o=>o.id===id);if(!o||!isActive(o.status))throw Error('Only orders not yet dispatched can be cancelled.');
 const amount=paid(o);const payments=amount>0?[...o.payments,{id:uid(),date,amount,type:'Refund' as const,method:o.method}]:o.payments;
 return {...s,orders:s.orders.map(x=>x.id===id?{...x,status:'Cancelled',payments}:x)};
}
export const blankState=():State=>({schema:1,products:[],orders:[],expenses:[]});
export function seed():State{
 const products:Product[]=[
 {id:'p1',sku:'CT-101',name:'Cotton floral print',category:'Cotton',unit:'m',stock:96,price:620,cost:380},
 {id:'p2',sku:'CT-102',name:'Premium plain cotton',category:'Cotton',unit:'m',stock:72,price:470,cost:275},
 {id:'p3',sku:'LN-201',name:'Linen textured',category:'Linen',unit:'yd',stock:47,price:980,cost:575},
 {id:'p4',sku:'CH-301',name:'Chiffon printed',category:'Chiffon',unit:'yd',stock:16.5,price:540,cost:320},
 {id:'p5',sku:'RY-401',name:'Rayon blossom',category:'Rayon',unit:'m',stock:58,price:650,cost:405},
 {id:'p6',sku:'SL-501',name:'Silk satin',category:'Silk',unit:'yd',stock:12,price:920,cost:510},
 {id:'p7',sku:'CR-601',name:'Crepe floral',category:'Crepe',unit:'m',stock:36,price:720,cost:410},
 {id:'p8',sku:'LN-202',name:'Linen pastel solid',category:'Linen',unit:'yd',stock:75,price:890,cost:510},
 {id:'p9',sku:'CT-103',name:'Cotton batik design',category:'Cotton',unit:'m',stock:9,price:790,cost:460},
 {id:'p10',sku:'RY-402',name:'Rayon plain',category:'Rayon',unit:'m',stock:0,price:590,cost:340}];
 const lines=(items:[number,number][])=>items.map(([i,quantity])=>{const p=products[i];return{productId:p.id,name:p.name,sku:p.sku,quantity,unit:p.unit,price:p.price,cost:p.cost}});
 const districts=['Colombo','Gampaha','Kandy','Galle','Matara','Kurunegala','Ratnapura','Kalutara'];
 const orders:Order[]=[];
 const add=(n:number,date:string,status:Status,channel:Channel,method:Method,items:[number,number][],portion:number,district:string)=>{
  const o:Order={id:'o'+n,ref:'RM-'+String(1000+n),date,customer:'Demo customer '+String(n).padStart(2,'0'),phone:'',district,address:'Example delivery address – '+district,channel,method,status,lines:lines(items),delivery:350,discount:n%5===0?100:0,payments:[],courier:['Dispatched','Delivered'].includes(status)?'Demo courier':'',tracking:['Dispatched','Delivered'].includes(status)?'DEMO-'+String(n).padStart(4,'0'):'',note:''};
  if(portion>0)o.payments=[{id:'pay'+n,date,amount:round(total(o)*portion),type:'Received',method}];
  orders.push(o);
 };
 let n=0;for(let m=7;m<=12;m++){for(let j=0;j<8+m-7;j++){
  n++;const i=(j+m)%9, k=(i+3)%9;add(n,'2026-'+String(m).padStart(2,'0')+'-'+String(2+j*2).padStart(2,'0'),'Delivered',CHANNELS[(j+m)%3],j%3===0?'Cash on delivery':'Bank transfer',[[i,4+j%5],[k,3+j%4]],1,districts[j%8]);
 }}
 add(++n,'2026-12-31','New','WhatsApp','Cash on delivery',[[0,3.5],[2,2]],0,'Colombo');
 add(++n,'2026-12-31','New','Facebook','Bank transfer',[[4,4]],0,'Galle');
 add(++n,'2026-12-30','Confirmed','WhatsApp','Bank transfer',[[1,5],[3,2]],0.5,'Kandy');
 add(++n,'2026-12-30','Packed','Instagram','Bank transfer',[[5,3],[8,2]],1,'Gampaha');
 add(++n,'2026-12-29','Dispatched','WhatsApp','Cash on delivery',[[2,5],[6,2]],0,'Matara');
 add(++n,'2026-12-28','Dispatched','Facebook','Bank transfer',[[7,5]],1,'Kalutara');
 add(++n,'2026-12-27','Delivered','WhatsApp','Cash on delivery',[[0,5],[4,3]],1,'Kurunegala');
 const expenses:Expense[]=[];for(let m=7;m<=12;m++){const date='2026-'+String(m).padStart(2,'0')+'-12';expenses.push({id:'e'+m+'a',date,category:'Packaging',description:'Demo parcel packaging supplies',amount:1800+m*240},{id:'e'+m+'b',date,category:'Marketing',description:'Demo social media promotion',amount:2000+m*100},{id:'e'+m+'c',date,category:'Courier',description:'Demo courier operating charges',amount:900+m*100});}
 return {schema:1,products,orders,expenses};
}
const validNumber=(n:unknown,min=0,max=1e9)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max&&Math.abs(n-round(n))<1e-7;
const str=(x:unknown,max=300)=>typeof x==='string'&&x.length<=max;
const date=(x:unknown)=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
export function validState(d:unknown):d is State{
 if(!d||typeof d!=='object')return false;const s=d as State;
 if(s.schema!==1||!Array.isArray(s.products)||!Array.isArray(s.orders)||!Array.isArray(s.expenses)||s.products.length>5000||s.orders.length>10000||s.expenses.length>10000)return false;
 try{
  const ids=new Set<string>(),skus=new Set<string>();
  for(const p of s.products){if(!p||!str(p.id,80)||!p.id||ids.has(p.id)||!str(p.sku,40)||!p.sku||skus.has(p.sku.toUpperCase())||!str(p.name,120)||!p.name||!CATEGORIES.includes(p.category)||!['m','yd'].includes(p.unit)||!validNumber(p.stock)||!validNumber(p.price,.01)||!validNumber(p.cost))return false;ids.add(p.id);skus.add(p.sku.toUpperCase());}
  const orderIds=new Set<string>(),refs=new Set<string>();const productMap=new Map(s.products.map(p=>[p.id,p]));
  for(const o of s.orders){
   if(!o||!str(o.id,80)||!o.id||orderIds.has(o.id)||!str(o.ref,40)||!o.ref||refs.has(o.ref)||!date(o.date)||!str(o.customer,120)||!o.customer||!str(o.phone,40)||!str(o.district,80)||!str(o.address,500)||!str(o.courier,80)||!str(o.tracking,120)||!str(o.note,500)||!CHANNELS.includes(o.channel)||!METHODS.includes(o.method)||!STATUSES.includes(o.status)||!Array.isArray(o.lines)||o.lines.length<1||o.lines.length>100||!Array.isArray(o.payments)||o.payments.length>100||!validNumber(o.delivery)||!validNumber(o.discount))return false;
   orderIds.add(o.id);refs.add(o.ref);
   if(o.lines.some(l=>!l||!productMap.has(l.productId)||!str(l.name,120)||!str(l.sku,40)||!['m','yd'].includes(l.unit)||productMap.get(l.productId)?.unit!==l.unit||!validNumber(l.quantity,.01)||!validNumber(l.price,.01)||!validNumber(l.cost)))return false;
   if(o.discount>subtotal(o)||o.payments.some(p=>!p||!str(p.id,80)||!date(p.date)||!validNumber(p.amount,.01)||!METHODS.includes(p.method)||!['Received','Refund'].includes(p.type))||paid(o)<0||paid(o)>total(o)||(o.status==='Cancelled'&&paid(o)!==0)||(['Dispatched','Delivered'].includes(o.status)&&(!o.courier||!o.tracking)))return false;
  }
  if(s.products.some(p=>available(s,p)<0))return false;
  const exIds=new Set<string>();for(const e of s.expenses){if(!e||!str(e.id,80)||!e.id||exIds.has(e.id)||!date(e.date)||!str(e.category,80)||!str(e.description,150)||!validNumber(e.amount,.01))return false;exIds.add(e.id);}
  return true;
 }catch{return false;}
}

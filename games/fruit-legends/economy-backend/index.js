// Deploy separately as a Firebase Cloud Function. Economy balances are independent of local saves.
const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {initializeApp}=require('firebase-admin/app');
const {getFirestore,FieldValue}=require('firebase-admin/firestore');
initializeApp();const db=getFirestore();
const fail=(m)=>{throw new HttpsError('failed-precondition',m)};
const items=['ore','wood','essence'];
exports.exchange=onCall({region:'europe-west1',enforceAppCheck:true},async req=>{
 if(!req.auth)throw new HttpsError('unauthenticated','Sign in');
 const uid=req.auth.uid,d=req.data||{},action=d.action;
 const wallet=id=>db.collection('fruitEconomyWallets').doc(id);
 const listings=db.collection('fruitEconomyListings');
 const history=db.collection('fruitEconomyHistory');
 const validId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(id);
 const integer=(n,max)=>Number.isSafeInteger(n)&&n>0&&n<=max;
 const initial={gold:1000,ore:20,wood:20,essence:5};
 if(action==='browse'){const q=await listings.where('status','==','open').limit(100).get();return q.docs.map(x=>({id:x.id,...x.data(),createdAt:null}));}
 if(action==='history'){const [a,b]=await Promise.all([history.where('buyer','==',uid).limit(50).get(),history.where('seller','==',uid).limit(50).get()]);return [...a.docs,...b.docs].map(x=>({id:x.id,...x.data(),createdAt:null}));}
 return db.runTransaction(async tx=>{
  const w=wallet(uid),snap=await tx.get(w),balance=snap.exists?snap.data():initial;
  if(action==='wallet'){if(!snap.exists)tx.create(w,initial);return balance}
  if(action==='list'){
   if(!items.includes(d.item)||!integer(d.quantity,10000)||!integer(d.price,1000000))fail('Invalid listing');
   if(balance[d.item]<d.quantity)fail('Insufficient items');
   const l=listings.doc();tx.set(w,{...balance,[d.item]:balance[d.item]-d.quantity});
   tx.create(l,{seller:uid,item:d.item,quantity:d.quantity,price:d.price,status:'open',createdAt:FieldValue.serverTimestamp()});return {id:l.id};
  }
  if(!['buy','cancel'].includes(action)||!validId(d.id))fail('Invalid action');
  const l=listings.doc(d.id),ls=await tx.get(l),a=ls.data();if(!a||a.status!=='open')fail('Listing unavailable');
  if(action==='cancel'){if(a.seller!==uid)fail('Not your listing');tx.set(w,{...balance,[a.item]:balance[a.item]+a.quantity});tx.update(l,{status:'cancelled'});return {ok:true}}
  if(a.seller===uid||balance.gold<a.price)fail('Cannot purchase');
  const sw=wallet(a.seller),ss=await tx.get(sw);if(!ss.exists)fail('Seller wallet missing');
  const tax=Math.floor(a.price*.05);
  tx.set(w,{...balance,gold:balance.gold-a.price,[a.item]:balance[a.item]+a.quantity});
  tx.update(sw,{gold:FieldValue.increment(a.price-tax)});
  tx.update(l,{status:'sold',buyer:uid,soldAt:FieldValue.serverTimestamp()});
  tx.create(history.doc(d.id),{seller:a.seller,buyer:uid,item:a.item,quantity:a.quantity,price:a.price,tax,createdAt:FieldValue.serverTimestamp()});
  return {ok:true,tax};
 });
});

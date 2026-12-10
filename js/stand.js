'use strict';
/* 盔甲架：放在地上，拿著盔甲右鍵替它穿上；空手右鍵把盔甲全部拿回來。盔甲存在 text 欄位：「id:耐久」×4，用 | 分隔 */
const standMat=new THREE.MeshLambertMaterial({color:0x9a6a3a});
function standGear(d){const r=[null,null,null,null];(d.text||'').split('|').forEach((q,i)=>{if(!q||i>3)return;const[a,b]=q.split(':').map(Number);if(a)r[i]={id:a,n:1,d:isNaN(b)||b<0?undefined:b}});return r}
function setStandGear(d,g){d.text=g.map(s=>s?s.id+':'+(s.d??-1):'').join('|')}
function standMesh(d,g){const B=(w,h,dp,x,y,z,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,dp),m||standMat);q.position.set(x,y,z);g.add(q);return q};
  B(.7,.06,.7,0,-.52,0);B(.08,1.35,.08,0,.18,0);B(.62,.07,.1,0,.62,0);B(.38,.06,.08,0,-.02,0);B(.12,.16,.12,0,.92,0);
  const gear=standGear(d),M=c=>new THREE.MeshLambertMaterial({color:new THREE.Color(c[0]/255,c[1]/255,c[2]/255)});
  for(let k=0;k<4;k++){const s=gear[k];if(!s)continue;const c=IT[s.id]&&IT[s.id].col||[180,180,180],m=M(c);
    if(k===0)B(.34,.3,.34,0,.95,0,m);if(k===1){B(.56,.5,.3,0,.38,0,m);B(.16,.42,.18,-.36,.42,0,m);B(.16,.42,.18,.36,.42,0,m)}
    if(k===2){B(.18,.5,.2,-.1,-.12,0,m);B(.18,.5,.2,.1,-.12,0,m);B(.5,.12,.28,0,.12,0,m)}if(k===3){B(.2,.16,.24,-.1,-.42,.02,m);B(.2,.16,.24,.1,-.42,.02,m)}}}
function useStand(d){const s=inv[slot],g=standGear(d);
  const a=s&&IT[s.id]&&IT[s.id].armor;
  if(a){const k=a.slot,old=g[k];g[k]={id:s.id,n:1,d:s.d};inv[slot]=old?{...old}:null;if(old&&old.d==null)delete inv[slot].d;if(!survival()&&!old)inv[slot]=s;achieve('stand')}
  else{let any=false;for(let k=0;k<4;k++)if(g[k]){any=true;if(survival()&&addItem(g[k].id,1,g[k].d)>0)spawnItem(g[k].id,1,d.px,d.py+1,d.pz,undefined,undefined,undefined,g[k].d);g[k]=null}if(!any){toast('拿著盔甲右鍵可以替盔甲架穿上');return}}
  setStandGear(d,g);scene.remove(d.m);decorMesh(d);snd('place');swing();refreshHUD();dirtySave=true}

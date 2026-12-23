'use strict';
/* 建材（編號 1024 起，和 256 以下的方塊、256～1023 的物品分開）：各種石材的階梯、台階、矮牆，玻璃片、鐵欄杆和 13 色彩磚。
   編號是「種類起點＋材質順序」，存檔會用到，只能往後加、不能改順序。這裡只有合成；方塊本身在 core.js 尾端 */
for(const[k,m]of Object.entries(BXM.st))shaped(['P  ','PP ','PPP'],{P:m},BXST+ +k,4);
for(const[k,m]of Object.entries(BXM.sl))shaped(['PPP'],{P:m},BXSL+ +k,6);
for(const[k,m]of Object.entries(BXM.wa))shaped(['PPP','PPP'],{P:m},BXWA+ +k,6);
shaped(['PPP','PPP'],{P:GLASS},BXPN,16);shaped(['PPP','PPP'],{P:IINGOT},BXPN+1,16);
/* 彩磚：沙子圍一圈染料；沒有染料的顏色用兩種彩磚調 */
[[0,BONEMEAL],[3,DYE+4],[4,DYE],[6,DYE+1],[7,DYE+3],[9,DYE+2]].forEach(([k,d])=>shaped(['SSS','SDS','SSS'],{S:SAND,D:d},BXCO+k,8));
[[2,0,3],[1,0,2],[5,4,6],[8,0,9],[10,4,9],[11,0,4],[12,5,3]].forEach(([k,a,b])=>{shaped(['AB'],{A:BXCO+a,B:BXCO+b},BXCO+k,2);shaped(['BA'],{A:BXCO+a,B:BXCO+b},BXCO+k,2)});
/* 木材：先找同樹種的配方，找不到才當成一般木頭 */
for(let k=0;k<4;k++){const i=BXWD+k*8;shaped(['L'],{L:i},i+1,4);shaped(['P  ','PP ','PPP'],{P:i+1},i+2,4);shaped(['PPP'],{P:i+1},i+3,6);shaped(['PSP','PSP'],{P:i+1,S:STICK},i+4,3);shaped(['SPS','SPS'],{P:i+1,S:STICK},i+5);SLAB_FULL[i+3]=i+1}

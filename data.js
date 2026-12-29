(function(g){'use strict';
const L=s=>s.split(',');
const first=L('Ava,Ilyas,Mira,Teo,Nadia,Kenji,Sana,Ruben,Imani,Lucan,Farah,Oren,Yuki,Dario,Leila,Anan,Petra,Kofi,Ines,Rafi,Zoya,Mateo,Elin,Tariq');
const last=L('Vale,Okafor,Rahman,Lindqvist,Moreau,Sato,Ferreira,Haddad,Novak,Iyer,Castell,Mbeki,Kowal,Serrano,Akhtar,Brandt,Oduya,Varga,Quill,Ashby');
const place=L('Dhaka,Lisbon,Osaka,Accra,Tallinn,Valparaíso,Tbilisi,Leeds,Oaxaca,Busan,Tromsø,Nairobi,Kochi,Porto,Montréal,Hobart');
const job=L('archivist,night-shift nurse,letterpress printer,field recordist,ferry engineer,ceramicist,astronomy tutor,street-food cook,cartographer,bike mechanic,restorer,translator');
const topic=L('astronomy,ceramics,cycling,film,cooking,poetry,architecture,gardening,synthesizers,typography,hiking,photography,history,robotics,textiles,birding');
const cats=L('Art,Science,Craft,Sound,Travel,Letters');
const voice=[t=>t+'.',t=>t.toLowerCase()+' (still thinking about it)',t=>'Note to self: '+t+'.',t=>t+'! Who else?'];
const thing=L('a torn map,the first rain,an old radio,a borrowed lens,the last train,a cracked bowl,a neighbour’s song,an unlabelled tape,the harbour fog,a misprinted page');
const verb=L('changed how I see,sent me back to,made me rethink,reminded me of,slowed down,opened a question about');
const when=L('This morning,After work,On Sunday,Halfway home,Late last night,During the power cut,Over tea');
function seed(s){let a=1779033703,b=3144134277,c=1013904242,d=2773480762;
for(let i=0;i<s.length;i++){const k=s.charCodeAt(i);a=b^Math.imul(a^k,597399067);b=c^Math.imul(b^k,2869860233);c=d^Math.imul(c^k,951274213);d=a^Math.imul(d^k,2716044179)}
return (a^b^c^d)>>>0}
function rng(s){let x=seed(s)||1;return()=>{x=(x+0x6D2B79F5)|0;let t=Math.imul(x^x>>>15,1|x);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const day=86400000,END=Date.UTC(2026,11,1);
function profile(id){if(typeof id!=='string'||!/^\d+$/.test(id))return null;
const r=rng('p:'+id),name=pick(r,first)+' '+pick(r,last),j=pick(r,job),loc=pick(r,place),t=[];
while(t.length<3){const x=pick(r,topic);if(!t.includes(x))t.push(x)}
const joined=END-Math.floor(200+r()*2500)*day;
return{id,name,username:name.toLowerCase().replace(' ','.')+'.'+id,job:j,location:loc,interests:t,category:pick(r,cats),joined,
bio:`${j[0].toUpperCase()+j.slice(1)} in ${loc}. Keeps notes on ${t[0]} and ${t[1]}; lately learning ${t[2]}. Collects stories about ${pick(r,thing)}.`,
followers:Math.floor(r()*r()*90000),following:Math.floor(r()*900),hue:Math.floor(r()*360),style:Math.floor(r()*voice.length)}}
function posts(p){const r=rng('posts:'+p.id),types=['text','image','video','audio','mixed'],n=6+Math.floor(r()*5),out=[];
for(let i=0;i<n;i++){const topicN=pick(r,p.interests),obj=pick(r,thing);
out.push({key:p.id+':'+i,type:i<5?types[i]:pick(r,types),time:p.joined+Math.floor(r()*(END-p.joined)),
text:voice[p.style](`${pick(r,when)} in ${p.location}, ${obj} ${pick(r,verb)} ${topicN}`),
desc:`A ${p.job}’s study of ${topicN}, prompted by ${obj}`,duration:8+Math.floor(r()*8)})}
return out.sort((a,b)=>b.time-a.time)}
function next(s){const a=s.split('');let i=a.length-1;while(i>=0&&a[i]==='9')a[i--]='0';if(i<0)a.unshift('1');else a[i]=String.fromCharCode(a[i].charCodeAt(0)+1);return a.join('')}
const api={profile,posts,rng,next,cats};g.AX=api;if(typeof module!=='undefined')module.exports=api})(this);

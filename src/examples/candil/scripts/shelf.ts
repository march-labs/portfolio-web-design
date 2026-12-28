let active:HTMLDialogElement|undefined
let flights:Animation[]=[]
function dismiss(immediate=false){
 if(!active)return
 const dialog=active
 const spine=dialog.previousElementSibling as HTMLButtonElement
 function finish(){
 dialog.close()
 spine.setAttribute('aria-expanded','false')
 if(active===dialog){active=undefined;spine.focus({preventScroll:true})}
 }
 if(immediate||!flights.length){flights.forEach(f=>f.cancel());finish();return}
 flights[0].onfinish=finish
 if(flights[0].playbackRate>0)flights.forEach(f=>f.reverse())
}
for(const spine of document.querySelectorAll<HTMLButtonElement>('.spine')){
 const dialog=spine.nextElementSibling as HTMLDialogElement
 const box=dialog.querySelector<HTMLElement>('.box')!
 const close=dialog.querySelector('button')!
 dialog.querySelector('.side')!.append(spine.firstElementChild!.cloneNode(true))
 close.onclick=()=>dismiss()
 spine.onclick=()=>{
 dismiss(true)
 active=dialog
 const from=spine.getBoundingClientRect()
 dialog.show()
 spine.setAttribute('aria-expanded','true')
 close.focus({preventScroll:true})
 const to=box.getBoundingClientRect()
 const x=from.x+from.width/2-to.x-to.width/2
 const y=from.y+from.height/2-to.y-to.height/2
 const scale=from.height/to.height
 box.style.setProperty('--depth',from.width/scale+'px')
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const veil=dialog.animate([{backgroundColor:'transparent'},{backgroundColor:getComputedStyle(dialog).backgroundColor}],{duration:reduced?150:420,easing:'ease-out',fill:'both'})
 const words=dialog.querySelector('.description')!.animate(
 reduced?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateX(-18px)'},{opacity:1,transform:'none'}],
 {duration:reduced?150:320,delay:reduced?0:330,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'})
 // The spine starts exactly over its slot, then the whole volume turns to show its cover.
 const pose=(dx:number,dy:number,s:number,turn:number,out:number)=>
 `translate(${dx}px,${dy}px) scale(${s}) perspective(1700px) rotateY(${turn}deg) translateX(${out}%)`
 const flight=box.animate(reduced?[{opacity:0},{opacity:1}]:[
 {transform:pose(x,y,scale,90,50)},
 {transform:pose(x*.9,y-from.height*.16,scale*1.03,84,46),offset:.26},
 {transform:pose(0,0,1,24,0)}
 ],{duration:reduced?150:720,easing:'cubic-bezier(.45,0,.15,1)',fill:'both'})
 flights=[flight,veil,words]
 }
}
document.addEventListener('click',e=>{
 const target=e.target as Element
 if(active&&(target===active||!target.closest('dialog,.spine')))dismiss()
})
document.addEventListener('keydown',e=>{
 if(!active||document.querySelector(':modal'))return
 if(e.key==='Escape')dismiss()
 if(e.key==='Tab'){
 const buttons=active.querySelectorAll<HTMLElement>('button,a')
 const first=buttons[0],last=buttons[buttons.length-1]
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
 else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
 }
})

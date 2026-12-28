let active:HTMLDialogElement|undefined
let flight:Animation|undefined
function dismiss(immediate=false){
 if(!active)return
 const dialog=active
 const spine=dialog.previousElementSibling as HTMLButtonElement
 function finish(){
 dialog.close()
 spine.setAttribute('aria-expanded','false')
 if(active===dialog){active=undefined;spine.focus({preventScroll:true})}
 }
 if(immediate||!flight){flight?.cancel();finish();return}
 flight.onfinish=finish
 if(flight.playbackRate>0)flight.reverse()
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
 flight=box.animate(reduced?[{opacity:0},{opacity:1}]:[
 {transform:`translate(${x}px,${y}px) scale(${scale}) rotateY(90deg) translateX(50%)`},
 {transform:`translate(${x*.8}px,${y*.7-38}px) scale(${scale*1.04}) rotateY(78deg) translateX(43%)`,offset:.28},
 {transform:'translate(0,0) scale(1) rotateY(0deg) translateX(0%)'}
 ],{duration:reduced?150:610,easing:'cubic-bezier(.33,0,.2,1)',fill:'both'})
 }
}
document.addEventListener('click',e=>{
 const target=e.target as Element
 if(active&&!target.closest('dialog,.spine'))dismiss()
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

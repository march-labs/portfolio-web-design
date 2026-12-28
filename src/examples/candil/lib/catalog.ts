import type {Book} from '../data/books'
const normal=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
export function parseQuery(p:URLSearchParams){
 return {q:p.get('q')||'',genre:p.get('genre')||'',mood:p.get('mood')||'',price:p.get('price')||'',sort:p.get('sort')||''}
}
type Query=ReturnType<typeof parseQuery>
export function toParams(q:Query){return new URLSearchParams(Object.entries(q).filter(([,v])=>v))}
export function filterBooks(books:Book[],q:Query){
 const result=books.filter(b=>normal(b.title+' '+b.author).includes(normal(q.q))&&
 (!q.genre||q.genre===b.genre)&&(!q.mood||b.moods.some(m=>m===q.mood))&&(!q.price||b.price<=Number(q.price)))
 if(q.sort==='title') result.sort((a,b)=>a.title.localeCompare(b.title,'es'))
 if(q.sort==='asc'||q.sort==='desc') result.sort((a,b)=>(a.price-b.price)*(q.sort==='asc'?1:-1))
 return result
}

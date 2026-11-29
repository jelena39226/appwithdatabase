import type {Task,Member} from "./types";
export function analyzeSprint(tasks:Task[],members:Member[]){
 const done=tasks.filter(t=>t.status==="done");
 const total=tasks.reduce((n,t)=>n+t.points,0);
 const completed=done.reduce((n,t)=>n+t.points,0);
 const open=tasks.filter(t=>t.status!=="done");
 const workload=members.map(m=>({id:m.id,name:m.fullName,total:tasks.filter(t=>t.assigneeId===m.id).reduce((n,t)=>n+t.points,0),done:done.filter(t=>t.assigneeId===m.id).reduce((n,t)=>n+t.points,0)}));
 const recommendations:string[]=[];
 if(!tasks.length) recommendations.push("Dogovorite cilj sprinta i razložite rad na konkretne zadatke.");
 else if(open.length) recommendations.push("Razmotrite prepreke kod nezavršenih zadataka i uskladite obim sledećeg sprinta sa kapacitetom tima.");
 else recommendations.push("Svi evidentirani zadaci su završeni. Razgovarajte o praksama koje su pomogle timu.");
 if(total>0&&workload.length>1&&workload.some(m=>m.total/total>0.6))recommendations.push("Proverite raspodelu opterećenja i dogovorite podršku kolegama. Poeni nisu mera individualne vrednosti.");
 if(open.some(t=>t.status==="review"))recommendations.push("Dogovorite redovne termine za pregled zadataka kako biste smanjili čekanje na review.");
 return {count:tasks.length,doneCount:done.length,total,completed,open,workload,recommendations,pct:total?Math.round(completed/total*100):0};
}

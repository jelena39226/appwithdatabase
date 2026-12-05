"use client";
import {createContext,useContext,useEffect,useState,useCallback,type ReactNode} from "react";
import {createClient} from "@/lib/supabase/client";
import type {Epic,Member,Project,Sprint,Story,Task,TaskStatus} from "./types";
type State={isProjectOwner:boolean;currentUserId:string;activeSprintId:string;project:Project;members:Member[];sprints:Sprint[];tasks:Task[];epics:Epic[];stories:Story[]};
type Store=State & {advanceSprint:(endsOn:string)=>Promise<boolean>;addEpic:(name:string)=>Promise<boolean>;addStory:(epicId:string,text:string,priority:Story["priority"],points:number)=>Promise<boolean>;currentUser:Member;activeSprint:Sprint;memberById:(id:string)=>Member|undefined;moveTask:(id:string,status:TaskStatus)=>Promise<boolean>;updateTask:(id:string,task:Pick<Task,"title"|"assigneeId"|"points"|"due">)=>Promise<boolean>;addTask:(task:Omit<Task,"id"|"sprintId"|"status">)=>Promise<boolean>;toggleStoryInSprint:(id:string)=>Promise<boolean>;reorderStories:(epicId:string,ids:string[])=>Promise<boolean>;updateProject:(project:Partial<Project>)=>Promise<boolean>};
const Context=createContext<Store|null>(null);
export function StoreProvider({children,userId}:{children:ReactNode;userId:string}){
 const [state,setState]=useState<State|null>(null);const [error,setError]=useState("");
 const load=useCallback(async()=>{try{
 const db=createClient();const id=sessionStorage.getItem("fairshare-project");
 if(!id){window.location.replace("/novi-projekat");return;}
 const results=await Promise.all([db.from("projects").select("*").eq("id",id).single(),...["members","sprints","tasks","epics","stories"].map(t=>db.from(t).select("*").eq("project_id",id))]);
 for(const r of results)if(r.error)throw r.error;
 const p=results[0].data; if(!p||Array.isArray(p))throw Error("project");
 const rows=(i:number)=>{const a=results[i].data;return Array.isArray(a)?a:[];};
 const members:Member[]=rows(1).map(m=>({id:m.id,name:m.name,fullName:m.full_name,initials:m.initials,color:m.color}));
 const me=rows(1).find(m=>m.user_id===userId);
 const sprints:Sprint[]=rows(2).map(s=>({id:s.id,number:s.number,status:s.status,endsOn:s.ends_on})).sort((a,b)=>a.number-b.number);
 const active=sprints.find(s=>s.status==="u-toku");if(!me||!active)throw Error("missing member or active sprint");
 setState({isProjectOwner:p.owner_id===userId,currentUserId:me.id,activeSprintId:active.id,project:{id:p.id,name:p.name,course:p.course,startDate:p.start_date??p.created_at.slice(0,10),deadline:p.deadline??"",inviteCode:""},members,sprints,tasks:rows(3).map(t=>({id:t.id,title:t.title,assigneeId:t.assignee_id,points:t.points,due:t.due??"",status:t.status,sprintId:t.sprint_id})),epics:rows(4).map(e=>({id:e.id,name:e.name,ai:e.ai})),stories:rows(5).map(s=>({id:s.id,epicId:s.epic_id,text:s.text,priority:s.priority,points:s.points,sprintId:s.sprint_id,order:s.sort_order}))});setError("");
 }catch{setError("Podaci nisu učitani. Proveri pristup projektu ili pokušaj ponovo.");}},[userId]);
 useEffect(()=>{void load();},[load]);
 if(!state)return <div className="p-6">{error||"Učitavanje projekta…"} {error&&<a href="/novi-projekat" className="underline">Moji projekti</a>}</div>;
 const db=createClient();const id=state.project.id;
 async function save(op:PromiseLike<{error:unknown}>){try{const {error}=await op;if(error)throw error;await load();return true;}catch(err){const detail=err instanceof Error?err.message:typeof err==="object"&&err!==null&&"message" in err?String(err.message):"";window.alert("Promena nije sačuvana."+ (detail?" "+detail:" Pokušaj ponovo."));return false;}}
 const store:Store={...state,currentUser:state.members.find(m=>m.id===state.currentUserId)!,activeSprint:state.sprints.find(s=>s.id===state.activeSprintId)!,memberById:i=>state.members.find(m=>m.id===i),
 addEpic:name=>save(db.from("epics").insert({project_id:id,name}).select("id").single()),
 addStory:(epicId,text,priority,points)=>save(db.from("stories").insert({project_id:id,epic_id:epicId,text,priority,points,sort_order:Math.max(0,...state.stories.filter(s=>s.epicId===epicId).map(s=>s.order))+1}).select("id").single()),
 advanceSprint:endsOn=>save(db.rpc("advance_sprint",{p_project:id,p_current:state.activeSprintId,p_ends_on:endsOn})),
 moveTask:(i,status)=>save(db.from("tasks").update({status}).eq("project_id",id).eq("id",i).select("id").single()),
 updateTask:(i,t)=>save(db.from("tasks").update({title:t.title,assignee_id:t.assigneeId,points:t.points,due:t.due||null}).eq("project_id",id).eq("sprint_id",state.activeSprintId).eq("id",i).select("id").single()),
 addTask:t=>save(db.from("tasks").insert({project_id:id,title:t.title,assignee_id:t.assigneeId,points:t.points,due:t.due||null,status:"todo",sprint_id:state.activeSprintId}).select("id").single()),
 toggleStoryInSprint:i=>save(db.from("stories").update({sprint_id:state.stories.find(s=>s.id===i)?.sprintId?null:state.activeSprintId}).eq("project_id",id).eq("id",i).select("id").single()),
 reorderStories:(epicId,ids)=>save(db.rpc("reorder_project_stories",{p_project:id,p_epic:epicId,p_ids:ids})),
 updateProject:p=>save(db.from("projects").update({...(p.name!==undefined?{name:p.name}:{}),...(p.course!==undefined?{course:p.course}:{}),...(p.startDate!==undefined?{start_date:p.startDate}:{}),...(p.deadline!==undefined?{deadline:p.deadline||null}: {})}).eq("id",id).select("id").single())};
 return <Context.Provider value={store}>{error&&<p role="alert">{error}</p>}{children}</Context.Provider>;
}
export function useAppStore(){const s=useContext(Context);if(!s)throw Error("StoreProvider missing");return s;}

import test from "node:test";
import assert from "node:assert/strict";
import { BLOCK_TYPES, draftFromRecord, moveItem, revisionFilter, seriesError, type SeriesDraft } from "../lib/series/composition";
import { presentBlock } from "../lib/series/presentation";
import { containsPhoto } from "../lib/media/references";
import Photo from "../lib/db/models/Photo";
import Project from "../lib/db/models/Project";
import { seriesDependencyError, loadSeriesPreview } from "../lib/series/server";
import { publishSeriesAction, updateProjectAction } from "../app/admin/(dashboard)/projects/actions";
import { projects as legacy } from "../lib/data/projects";
import { visibleProjects } from "../lib/publication/policy";
const draft:SeriesDraft={version:1,title:"Quiet light",slug:"quiet-light",label:"Selected Works",year:"2026",category:"PLACE",location:"India",description:"A sequence.",tags:[],theme:"ivory",primary:"cover",secondaries:[],storyBlocks:[]};
test("all seven layouts have validated photographic and text slots",()=>{
 for(const type of BLOCK_TYPES){const block=type.startsWith("asymmetric")?{type,dominant:"one",supporting:"two"}:type==="supporting-sequence"?{type,images:["one","two"]}:{type,image:"one",...(type.startsWith("image-text")?{text:"An observation."}:{})};assert.equal(seriesError({...draft,storyBlocks:[block]},true),null);}
 assert.match(seriesError({...draft,storyBlocks:[{type:"unsupported"}]})??"",/Unsupported/);
 assert.match(seriesError({...draft,storyBlocks:[{type:"image-text",image:"one",text:42}]})??"",/text/);
 assert.match(seriesError({...draft,storyBlocks:[{type:"full-width",image:{src:"arbitrary"}}]})??"",/photograph/);
 assert.match(seriesError({...draft,storyBlocks:[{type:"supporting-sequence",images:["one","two","three"]}]})??"",/two/);
});
test("sequence reorder is immutable and bounds-checked",()=>{
 const sequence=["one","two","three"];assert.deepEqual(moveItem(sequence,0,2),["two","three","one"]);assert.deepEqual(sequence,["one","two","three"]);assert.equal(moveItem(sequence,NaN,0),sequence);
});
test("adapting an existing record isolates draft changes from its published snapshot",()=>{
 const record={...draft,primary:{_id:"507f1f77bcf86cd799439011"},storyBlocks:[{type:"full-width",image:{_id:"507f1f77bcf86cd799439012",slug:"one",src:"retained-original"}}]};const editable=draftFromRecord(record);editable.storyBlocks[0].image="different";assert.equal(record.storyBlocks[0].image.src,"retained-original");assert.equal(record.storyBlocks[0].image.slug,"one");assert.equal(editable.primary,"507f1f77bcf86cd799439011");
 assert.equal(containsPhoto({editorialDraft:editable},{_id:"different",slug:"unused",src:"https://example.test/original"}),true);
});
test("publication rejects missing or unpublished photo references",async t=>{
 t.mock.method(Photo,"find",((query:Record<string,unknown>)=>{assert.equal(query.status,"PUBLISHED");return {lean:async()=>[]};}) as never);
 assert.match(await seriesDependencyError(draft,true)??"",/Missing or unpublished/);
});
test("revision compare-and-set rejects concurrent publication and supports old records",async t=>{
 let current=3;t.mock.method(Project,"updateOne",((filter:{revision:number})=>{if(filter.revision!==current)return Promise.resolve({modifiedCount:0});current++;return Promise.resolve({modifiedCount:1});}) as never);
 const filter=revisionFilter("id",3);const results=await Promise.all([Project.updateOne(filter,{$inc:{revision:1}}),Project.updateOne(filter,{$inc:{revision:1}})]);assert.equal(results.reduce((sum,result)=>sum+result.modifiedCount,0),1);assert.deepEqual(revisionFilter("id",0),{_id:"id",$or:[{revision:0},{revision:{$exists:false}}]});
});
test("series preview, save and publication enforce the server session boundary",async()=>{
 for(const action of [()=>publishSeriesAction("507f1f77bcf86cd799439011",1),()=>updateProjectAction("507f1f77bcf86cd799439011",draft,1),()=>loadSeriesPreview("507f1f77bcf86cd799439011",1)])await assert.rejects(action);
});
test("legacy series remain explicit, and are not automatically migrated",()=>{
 assert.deepEqual(visibleProjects([],legacy),legacy);const owned={slug:legacy[0].slug,status:"DRAFT"};assert.equal(visibleProjects([owned],[legacy[0]]).length,0);
});

test("optional draft fields do not require a live composition or database migration",async()=>{
 const document=new Project({title:draft.title,slug:draft.slug,status:"DRAFT",editorialDraft:draft,revision:1});
 await document.validate();
 const invalidPublished=new Project({title:draft.title,slug:draft.slug,status:"PUBLISHED"});
 await assert.rejects(()=>invalidPublished.validate());
});

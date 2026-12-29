import Homepage from "../../../components/home/Homepage";
import Navigation from "../../../components/navigation/Navigation";
import { loadHomepageDraftPreview } from "../../../lib/homepage/server";
import { connection } from "next/server";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata={robots:"noindex, nofollow",title:"Private homepage preview"};
export default async function Preview({searchParams}:{searchParams:Promise<{revision?:string}>}) {
 const {revision}=await searchParams;
 const result=await loadHomepageDraftPreview(revision);
 await connection();
 if(result.error)return <p>Preview unavailable: {result.error}</p>;
 return <><Navigation preview/><Homepage configuration={result.config}/></>;
}

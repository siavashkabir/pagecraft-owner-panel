import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { z } from 'zod';
function publicClient() {
 const url=process.env['SUPABASE_URL']; const key=process.env['SUPABASE_PUBLISHABLE_KEY']; if(!url||!key) throw new Error('اطلاعات سایت در دسترس نیست.');
 return createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith('sb_')&&h.get('Authorization')===`Bearer ${key}`)h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
}
export const getServicePages=createServerFn({method:'GET'}).handler(async()=>{const {data,error}=await publicClient().from('service_pages').select('*').eq('enabled',true);if(error)throw new Error(error.message);return data;});
export const getDesignStyles=createServerFn({method:'GET'}).handler(async()=>{const {data,error}=await publicClient().from('design_styles').select('*').eq('published',true).order('sort_order');if(error)throw new Error(error.message);return data;});
export const getArticles=createServerFn({method:'GET'}).handler(async()=>{const {data,error}=await publicClient().from('blog_posts').select('*').eq('published',true).order('published_at',{ascending:false});if(error)throw new Error(error.message);return data;});
export const getPortfolio=createServerFn({method:'GET'}).handler(async()=>{const {data,error}=await publicClient().from('portfolio_items').select('*').eq('published',true).order('sort_order');if(error)throw new Error(error.message);return data;});
export const getReviews=createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.string().uuid().parse(v)).handler(async({data})=>{const {data:rows,error}=await publicClient().rpc('get_public_reviews',{p_bot:data,p_limit:50});if(error)throw new Error(error.message);return rows;});

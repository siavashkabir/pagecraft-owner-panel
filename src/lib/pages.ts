import { queryOptions } from '@tanstack/react-query';
import { getServicePages,getDesignStyles,getArticles,getPortfolio } from './pages.functions';
export const servicePagesQuery=queryOptions({queryKey:['service-pages'],queryFn:()=>getServicePages()});
export const designStylesQuery=queryOptions({queryKey:['design-styles'],queryFn:()=>getDesignStyles()});
export const articlesQuery=queryOptions({queryKey:['articles'],queryFn:()=>getArticles()});
export const portfolioQuery=queryOptions({queryKey:['portfolio'],queryFn:()=>getPortfolio()});

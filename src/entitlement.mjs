export const FREE_REPORT_LIMIT=3, FREE_WINDOW_DAYS=90;
export function freeEntitlement(reports=[],now=new Date()){
 const used=reports.filter(r=>r.free).length;
 return {limit:FREE_REPORT_LIMIT,used,remaining:Math.max(0,FREE_REPORT_LIMIT-used),windowDays:FREE_WINDOW_DAYS,canGenerate:used<FREE_REPORT_LIMIT};
}
export function validateWindow(start,end){
 const days=(new Date(end)-new Date(start))/86400000+1;
 return {days,ok:days>0&&days<=FREE_WINDOW_DAYS};
}
export const COLUMN_ALIASES={order_id:['order id','order_id','orderid'],gross:['net order value','gross','subtotal (items total)','customer payable'],commission:['service fee','commission','service fees'],ads:['ads','advertising','addition/deduction'],refund:['refund','complaint deduction'],payout:['order level payout','net payout','payout']};
export function mapColumns(headers){const norm=s=>String(s).trim().toLowerCase();const out={};for(const[k,aliases]of Object.entries(COLUMN_ALIASES)){const h=headers.find(x=>aliases.includes(norm(x)));if(h)out[k]=h}return out}

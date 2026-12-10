export function createInventory(){return {iron:30,ice:20,aluminum:15,silicon:10,parts:8,rations:12};}
export function canAfford(inv,cost){return Object.entries(cost).every(([k,v])=>(inv[k]||0)>=v);}
export function spend(inv,cost){if(!canAfford(inv,cost))return false;for(const [k,v] of Object.entries(cost))inv[k]-=v;return true;}

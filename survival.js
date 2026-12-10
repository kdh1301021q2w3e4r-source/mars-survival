export function createSurvival(){
  return {oxygen:100,water:100,food:100,temp:100,power:100,elapsed:0};
}
export function updateSurvival(s,dt,insideHabitat=false){
  s.elapsed+=dt;
  const factor=insideHabitat?.12:1;
  s.oxygen=Math.max(0,s.oxygen-dt*.035*factor);
  s.water=Math.max(0,s.water-dt*.025);
  s.food=Math.max(0,s.food-dt*.012);
  s.temp=Math.max(0,Math.min(100,s.temp+dt*(insideHabitat?.12:-.018)));
  s.power=Math.max(0,Math.min(100,s.power+dt*(insideHabitat?.08:-.008)));
}

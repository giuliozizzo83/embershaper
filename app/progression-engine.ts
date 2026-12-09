export type ScalingStep<T>={level:number;value:T};

export function scaledValue<T>(level:number,steps:ScalingStep<T>[],fallback:T):T{
  return [...steps].sort((a,b)=>a.level-b.level).reduce((value,step)=>level>=step.level?step.value:value,fallback);
}

export type DependencyRequirement={
  id:string;
  label:string;
  detail:string;
  step:number;
  active:boolean;
  complete:boolean;
};

export const activeDependencies=(items:DependencyRequirement[])=>items.filter(item=>item.active);
export const firstMissingDependency=(items:DependencyRequirement[])=>activeDependencies(items).find(item=>!item.complete);


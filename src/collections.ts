import type {Lang} from './content';

// Intentionally empty. Add approved material to each locale independently.
type Entry = {title:string; text?:string; link?:string};
export const records:Record<Lang,Record<string,Entry[]>> = {zh:{},en:{}};

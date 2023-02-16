import { Circle, CircleIndex, Circles } from "../../shared";

export class GovernanceCirclesHelper {
  static findByName(circles: Circles, name: string, throws = false): Circle | undefined {
    const circleIndex = Object.keys(circles).find((key) => (circles[key as unknown as CircleIndex] as Circle).name === name);
    
    if (throws) {
      if (circleIndex === undefined) {
        throw new Error(`Circle with name ${name} not found`);
      }
    }
    
    return circles[circleIndex as unknown as CircleIndex] as Circle;
  }
}
import { Circles, Circle, CircleIndex } from "src/shared/interfaces/governance/Circles";

export class GovernanceCirclesHelper {
  static findByName(circles: Circles, name: string): Circle | undefined {
    const circleIndex = Object.keys(circles).find((key) => (circles[key as unknown as CircleIndex] as Circle).name === name);
    return circles[circleIndex as unknown as CircleIndex];
  }

  static findByNameThrows(circles: Circles, name: string):  Circle {
    const circle = this.findByName(circles, name)

    if (circle === undefined) {
      throw new Error(`Circle with name ${name} not found`);
    }

    return circle;
  }
}
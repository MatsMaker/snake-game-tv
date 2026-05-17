export class Point {
  protected _x: number;
  protected _y: number;

  constructor(x: number, y: number) {
    this._x = x;
    this._y = y;
  }

  get x(): number {
    return this._x;
  }

  get y(): number {
    return this._y;
  }

  public equals(other: Point): boolean {
    return this._x === other.x && this._y === other.y;
  }
}

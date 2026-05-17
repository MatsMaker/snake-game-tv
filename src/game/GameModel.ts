import { Point } from './Point';
import { Snake } from './Snake';

export class GameModel {

  protected _snake: Snake | null;
  protected _food: Point | null;
  protected _score: number;

  protected _running: boolean;
  protected readonly cols: number;
  protected readonly rows: number;
  protected readonly initialSnakeLength: number;

  constructor(cols: number, rows: number, initialSnakeLength: number) {
    this.cols = cols;
    this.rows = rows;
    this.initialSnakeLength = initialSnakeLength;
    this._snake = null;
    this._food = null;
    this._score = 0;
    this._running = false;
  }

  get running(): boolean {
    return this._running;
  }

  get snake(): Snake | null {
    return this._snake;
  }

  get food(): Point | null {
    return this._food;
  }

  get score(): number {
    return this._score;
  }

  protected randomEmptyCell(): Point {
    if (!this._snake) {
      return new Point(0, 0);
    }
    
    for (let tries = 0; tries < 500; tries++) {
      const x = Math.floor(Math.random() * this.cols);
      const y = Math.floor(Math.random() * this.rows);
      const occupied = this._snake.segments.some(seg => seg.x === x && seg.y === y);
      if (!occupied) {
        return new Point(x, y);
      }
    }
    return new Point(0, 0);
  }

  public clear(): void {
    this._snake = null;
    this._food = null;
    this._score = 0;
    this._running = false;
  }

  public reset(): void {
    this._snake = new Snake(
      Math.floor(this.cols / 2),
      Math.floor(this.rows / 2),
      this.initialSnakeLength
    );
    this._food = this.randomEmptyCell();
    this._score = 0;
    this._running = true;
  }

  public queueDirection(dx: number, dy: number): void {
    if (this._snake) {
      this._snake.queueDirection(dx, dy);
    }
  }

  public step(): void {
    if (!this._running || !this._snake) {
      return;
    }
    this._snake.step();
    const head = this._snake.head();
    if (head.x < 0 || head.x >= this.cols || head.y < 0 || head.y >= this.rows) {
      this._running = false;
      return;
    }
    if (this._snake.hitsSelf()) {
      this._running = false;
      return;
    }
    if (this._food && head.equals(this._food)) {
      this._snake.grow(1);
      this._score += 1;
      this._food = this.randomEmptyCell();
    }
  }
}

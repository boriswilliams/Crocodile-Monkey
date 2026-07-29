import { PhysicsCollection } from '../physicsCollection';

export abstract class Force {

  protected engine: PhysicsCollection;

  private targets: Set<string>;

  constructor(engine: PhysicsCollection) {

    this.engine = engine;
    this.engine.addForce(this);
    
    this.targets = new Set();
  }

  protected add(key: string): void {

    this.targets.add(key);
  }

  protected *getAll(): Generator<string, void, void> {
    
    for (const target of this.targets)
      yield target;
  }

  public abstract apply(...args: any[]): void;
  
  public abstract run(): void;
}

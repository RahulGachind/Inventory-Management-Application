import { Router } from "express";

abstract class BaseRouter {
  protected constructor(public readonly path: string, public readonly router: Router) {}

  protected abstract handleRoutes(): void;
}

export { BaseRouter };
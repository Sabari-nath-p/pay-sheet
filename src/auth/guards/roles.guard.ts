import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { USER_TYPES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class UserTypesGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredUserTypes = this.reflector.getAllAndOverride<string[]>(USER_TYPES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (!requiredUserTypes) {
            return true;
        }

        const { user } = context.switchToHttp().getRequest();
        return requiredUserTypes.some((userType) => user.userType === userType);
    }
}

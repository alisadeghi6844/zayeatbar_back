"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OptionalAuthGuard = exports.AuthGuard = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
function extractBearerToken(request) {
    const raw = request.headers.authorization;
    if (!raw || typeof raw !== 'string') {
        return undefined;
    }
    const [type, token] = raw.split(/\s+/);
    return type === 'Bearer' && token ? token : undefined;
}
async function verifyAndAttachUser(jwtService, request, token) {
    let payload;
    try {
        payload = await jwtService.verifyAsync(token);
    }
    catch {
        throw new common_1.UnauthorizedException();
    }
    const sub = payload['sub'];
    if (typeof sub !== 'string' || !sub) {
        throw new common_1.UnauthorizedException();
    }
    request.user = { id: sub, ...payload };
}
let AuthGuard = class AuthGuard {
    jwtService;
    constructor(jwtService) {
        this.jwtService = jwtService;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const token = extractBearerToken(request);
        if (!token) {
            throw new common_1.UnauthorizedException();
        }
        await verifyAndAttachUser(this.jwtService, request, token);
        return true;
    }
};
exports.AuthGuard = AuthGuard;
exports.AuthGuard = AuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService])
], AuthGuard);
let OptionalAuthGuard = class OptionalAuthGuard {
    jwtService;
    constructor(jwtService) {
        this.jwtService = jwtService;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const token = extractBearerToken(request);
        if (!token) {
            return true;
        }
        await verifyAndAttachUser(this.jwtService, request, token);
        return true;
    }
};
exports.OptionalAuthGuard = OptionalAuthGuard;
exports.OptionalAuthGuard = OptionalAuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService])
], OptionalAuthGuard);
//# sourceMappingURL=auth.guard.js.map
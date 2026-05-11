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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const crypto_1 = require("crypto");
const enums_1 = require("../../../common/enums");
const billing_constants_1 = require("../billing.constants");
const payment_entity_1 = require("./entities/payment.entity");
let PaymentsService = class PaymentsService {
    constructor(paymentRepo, gateway) {
        this.paymentRepo = paymentRepo;
        this.gateway = gateway;
    }
    async findByUserId(userId, take = 50) {
        return this.paymentRepo.find({
            where: { userId },
            order: { createdAt: 'DESC' },
            take,
        });
    }
    async findById(id) {
        return this.paymentRepo.findOne({ where: { id } });
    }
    async createPaymentRecord(dto, actingUserId, options) {
        const targetUserId = options.allowUserIdOverride && dto.userId ? dto.userId : actingUserId;
        if (!options.allowUserIdOverride &&
            dto.userId &&
            dto.userId !== actingUserId) {
            throw new common_1.BadRequestException('Cannot create payment for another user');
        }
        const refId = dto.refId ?? `pay_${(0, crypto_1.randomUUID)()}`;
        const row = this.paymentRepo.create({
            userId: targetUserId,
            amount: dto.amount,
            type: dto.type,
            status: dto.status ?? enums_1.PaymentStatus.PENDING,
            refId,
        });
        return this.paymentRepo.save(row);
    }
    async createAndCharge(params) {
        const refId = params.refId ?? `pay_${(0, crypto_1.randomUUID)()}`;
        const pending = await this.paymentRepo.save(this.paymentRepo.create({
            userId: params.userId,
            amount: params.amount,
            type: params.type,
            status: enums_1.PaymentStatus.PENDING,
            refId,
        }));
        const result = await this.gateway.charge({
            refId: pending.refId,
            userId: pending.userId,
            amount: pending.amount,
            type: pending.type,
        });
        pending.status = result.success
            ? enums_1.PaymentStatus.SUCCESS
            : enums_1.PaymentStatus.FAILED;
        return this.paymentRepo.save(pending);
    }
    async chargeExisting(paymentId) {
        const payment = await this.paymentRepo.findOne({
            where: { id: paymentId },
        });
        if (!payment) {
            throw new common_1.NotFoundException('Payment not found');
        }
        if (payment.status !== enums_1.PaymentStatus.PENDING) {
            throw new common_1.BadRequestException('Payment is not pending');
        }
        const result = await this.gateway.charge({
            refId: payment.refId,
            userId: payment.userId,
            amount: payment.amount,
            type: payment.type,
        });
        payment.status = result.success
            ? enums_1.PaymentStatus.SUCCESS
            : enums_1.PaymentStatus.FAILED;
        return this.paymentRepo.save(payment);
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(payment_entity_1.Payment)),
    __param(1, (0, common_1.Inject)(billing_constants_1.PAYMENT_GATEWAY)),
    __metadata("design:paramtypes", [typeorm_2.Repository, Object])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map
ALTER TYPE "OrderStatus" ADD VALUE 'HILANG';

ALTER TABLE "OrderItem"
    ADD COLUMN "lostQuantity" INTEGER NOT NULL DEFAULT 0,
    ADD CONSTRAINT "OrderItem_lostQuantity_check"
        CHECK ("lostQuantity" >= 0 AND "lostQuantity" <= "quantity");
